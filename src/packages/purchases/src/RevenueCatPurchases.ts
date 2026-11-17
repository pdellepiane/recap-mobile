import type { Purchases } from './Purchases';
import { PurchaseFailedError, PurchasesUnavailableError, describePurchasesError } from './errors';
import type {
  CustomerPurchaseInfo,
  PurchaseOffering,
  PurchasePackageSummary,
  PurchaseResult,
  PurchasesDiagnostics,
} from './models';
import { NativeModules, Platform, TurboModuleRegistry } from 'react-native';
import type { CustomerInfo, PurchasesOffering, PurchasesPackage } from 'react-native-purchases';

export type RevenueCatConfig = {
  iosApiKey?: string;
  androidApiKey?: string;
  /**
   * RevenueCat Test Store key (`test_…`). When set (opt-in via env), used instead
   * of the App Store / Play public keys.
   */
  testApiKey?: string;
  /** Offering that contains the one-time package. Empty uses Current. */
  offeringIdentifier?: string;
  /** RevenueCat package identifier, e.g. `one-shot-recharge`. */
  packageIdentifier?: string;
  /**
   * Called once for every RevenueCat/store failure (cancellations excluded), with
   * `operation`, `offering`, `platform` and the {@link describePurchasesError} fields.
   * Use it to forward to Sentry / analytics.
   */
  onError?: (error: unknown, context: Record<string, unknown>) => void;
};

type PurchasesSdk = typeof import('react-native-purchases').default;

const SUBSCRIPTION_PACKAGES = new Set([
  'MONTHLY',
  'ANNUAL',
  'WEEKLY',
  'TWO_MONTH',
  'THREE_MONTH',
  'SIX_MONTH',
]);

/**
 * RevenueCat adapter for one-time IAPs. Stays inert without a platform public
 * SDK key and the native module, so Expo Go never calls the SDK.
 */
export class RevenueCatPurchases implements Purchases {
  private readonly iosApiKey?: string;
  private readonly androidApiKey?: string;
  private readonly testApiKey?: string;
  private readonly offeringIdentifier?: string;
  private readonly packageIdentifier?: string;
  private readonly onError?: RevenueCatConfig['onError'];
  private starting: Promise<void> | null = null;

  constructor(config: RevenueCatConfig) {
    this.iosApiKey = blankToUndefined(config.iosApiKey);
    this.androidApiKey = blankToUndefined(config.androidApiKey);
    this.testApiKey = blankToUndefined(config.testApiKey);
    this.offeringIdentifier = blankToUndefined(config.offeringIdentifier);
    this.packageIdentifier = blankToUndefined(config.packageIdentifier);
    this.onError = config.onError;
  }

  isAvailable(): boolean {
    return this.platformKey() != null && nativePurchasesLinked();
  }

  getDiagnostics(): PurchasesDiagnostics {
    const key = this.platformKey();
    const nativeLinked = nativePurchasesLinked();
    return {
      purchases_available: key != null && nativeLinked,
      purchases_platform: Platform.OS,
      purchases_key_present: key != null,
      purchases_key_prefix: key ? key.slice(0, 5) : null,
      purchases_native_linked: nativeLinked,
      purchases_offering: this.offeringIdentifier ?? 'current',
      purchases_test_store: this.testApiKey != null,
    };
  }

  async configure(appUserId?: string): Promise<void> {
    if (!this.isAvailable()) {
      return;
    }
    if (!this.starting) {
      this.starting = this.start(appUserId).catch((error: unknown) => {
        this.starting = null;
        this.report(error, 'configure');
        throw error;
      });
    }
    await this.starting;
    if (appUserId) {
      try {
        await this.identify(appUserId);
      } catch (error) {
        this.report(error, 'logIn');
        throw error;
      }
    }
  }

  async getOfferings(): Promise<PurchaseOffering[]> {
    if (!this.isAvailable()) {
      return [];
    }
    await this.configure();
    const sdk = loadPurchases();
    if (!sdk) {
      return [];
    }
    try {
      const offerings = await sdk.getOfferings();
      const available = Object.keys(offerings.all).join(',') || 'none';
      const selected = this.offeringIdentifier
        ? offerings.all[this.offeringIdentifier]
        : offerings.current;
      if (this.offeringIdentifier && !selected) {
        this.report(
          new Error(`Offering "${this.offeringIdentifier}" not returned by RevenueCat`),
          'getOfferings',
          { available_offerings: available },
        );
        return [];
      }
      const result = selected
        ? [toOffering(selected)]
        : Object.values(offerings.all).map(toOffering);
      if (result.every((offering) => offering.packages.length === 0)) {
        // RevenueCat drops packages whose store product could not be fetched.
        this.report(new Error('Offering has no purchasable packages'), 'getOfferings', {
          available_offerings: available,
        });
      }
      return result;
    } catch (error) {
      this.report(error, 'getOfferings');
      return [];
    }
  }

  async getOneTimePackage(): Promise<PurchasePackageSummary | null> {
    if (!this.isAvailable()) {
      return null;
    }
    await this.configure();
    const sdk = loadPurchases();
    if (!sdk) {
      return null;
    }
    try {
      const selected = await findPackage(sdk, this.packageIdentifier, this.offeringIdentifier);
      return selected ? toPackage(selected) : null;
    } catch (error) {
      this.report(error, 'getOneTimePackage');
      throw error;
    }
  }

  async purchasePackage(packageId: string): Promise<PurchaseResult> {
    this.assertAvailable();
    await this.configure();
    const sdk = loadPurchases();
    if (!sdk) {
      throw new PurchasesUnavailableError();
    }
    let selected: PurchasesPackage | null;
    try {
      selected = await findPackage(sdk, packageId, this.offeringIdentifier);
    } catch (error) {
      this.report(error, 'purchasePackage', { package_id: packageId, step: 'findPackage' });
      throw new PurchaseFailedError(error);
    }
    if (!selected) {
      const error = new Error(`Unknown package ${packageId}`);
      this.report(error, 'purchasePackage', { package_id: packageId, step: 'findPackage' });
      throw new PurchaseFailedError(error);
    }
    if (isSubscriptionPackage(selected)) {
      const error = new Error(`Package ${packageId} is a subscription`);
      this.report(error, 'purchasePackage', { package_id: packageId, step: 'findPackage' });
      throw new PurchaseFailedError(error);
    }
    try {
      const { customerInfo } = await sdk.purchasePackage(selected);
      return { success: true, customerInfo: toCustomerInfo(customerInfo) };
    } catch (error) {
      if (isUserCancelled(error)) {
        return { success: false, customerInfo: null, userCancelled: true };
      }
      this.report(error, 'purchasePackage', {
        package_id: packageId,
        product_id: selected.product.identifier,
        step: 'purchase',
      });
      throw new PurchaseFailedError(error);
    }
  }

  async restorePurchases(): Promise<PurchaseResult> {
    this.assertAvailable();
    await this.configure();
    const sdk = loadPurchases();
    if (!sdk) {
      throw new PurchasesUnavailableError();
    }
    try {
      const customerInfo = await sdk.restorePurchases();
      return { success: true, customerInfo: toCustomerInfo(customerInfo) };
    } catch (error) {
      if (isUserCancelled(error)) {
        return { success: false, customerInfo: null, userCancelled: true };
      }
      this.report(error, 'restorePurchases');
      throw new PurchaseFailedError(error);
    }
  }

  async getCustomerInfo(): Promise<CustomerPurchaseInfo | null> {
    if (!this.isAvailable()) {
      return null;
    }
    await this.configure();
    const sdk = loadPurchases();
    if (!sdk) {
      return null;
    }
    try {
      return toCustomerInfo(await sdk.getCustomerInfo());
    } catch (error) {
      this.report(error, 'getCustomerInfo');
      throw error;
    }
  }

  async logOut(): Promise<void> {
    if (!this.isAvailable()) {
      return;
    }
    try {
      await this.configure();
    } catch {
      return; // Already reported by configure().
    }
    try {
      const sdk = loadPurchases();
      if (!sdk || (await sdk.isAnonymous())) {
        return;
      }
      await sdk.logOut();
    } catch (error) {
      // Signing out of the app still succeeds if RevenueCat rejects logOut.
      this.report(error, 'logOut');
    }
  }

  /** Forwards a failure to `onError`. Reporting must never break a purchase flow. */
  private report(error: unknown, operation: string, extra: Record<string, unknown> = {}): void {
    if (__DEV__) {
      console.warn(`[RevenueCatPurchases] ${operation} failed`, error);
    }
    try {
      this.onError?.(error, {
        operation,
        ...this.getDiagnostics(),
        ...describePurchasesError(error),
        ...extra,
      });
    } catch {
      // Ignore reporter failures.
    }
  }

  private async start(appUserId?: string): Promise<void> {
    const sdk = loadPurchases();
    const apiKey = this.platformKey();
    if (!sdk || !apiKey) {
      return;
    }
    if (await sdk.isConfigured()) {
      return;
    }
    if (__DEV__) {
      const mod = require('react-native-purchases') as {
        LOG_LEVEL?: { DEBUG: unknown };
        default?: { LOG_LEVEL?: { DEBUG: unknown } };
      };
      const logLevel = mod.LOG_LEVEL ?? mod.default?.LOG_LEVEL;
      if (logLevel?.DEBUG != null) {
        sdk.setLogLevel(logLevel.DEBUG as never);
      }
    }
    sdk.configure({ apiKey, appUserID: appUserId ?? null });
  }

  private async identify(appUserId: string): Promise<void> {
    const sdk = loadPurchases();
    if (!sdk) {
      return;
    }
    await sdk.logIn(appUserId);
  }

  private platformKey(): string | undefined {
    // testApiKey is only passed when EXPO_PUBLIC_REVENUECAT_USE_TEST_STORE=1.
    if (this.testApiKey) {
      return this.testApiKey;
    }
    if (Platform.OS === 'ios') {
      return this.iosApiKey;
    }
    if (Platform.OS === 'android') {
      return this.androidApiKey;
    }
    return undefined;
  }

  private assertAvailable(): void {
    if (!this.isAvailable()) {
      throw new PurchasesUnavailableError();
    }
  }
}

function blankToUndefined(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function nativePurchasesLinked(): boolean {
  return nativeModuleLinked('RNPurchases');
}

function nativeModuleLinked(name: string): boolean {
  try {
    if (TurboModuleRegistry.get(name) != null) {
      return true;
    }
  } catch {
    // Missing TurboModules throw; fall through to the legacy registry.
  }
  return NativeModules[name] != null;
}

function loadPurchases(): PurchasesSdk | null {
  try {
    const loaded = require('react-native-purchases') as PurchasesSdk & { default?: PurchasesSdk };
    const sdk = loaded.default ?? loaded;
    return typeof sdk.configure === 'function' ? sdk : null;
  } catch {
    return null;
  }
}

function isSubscriptionPackage(pkg: PurchasesPackage): boolean {
  return (
    pkg.product.productCategory === 'SUBSCRIPTION' || SUBSCRIPTION_PACKAGES.has(pkg.packageType)
  );
}

function toOffering(offering: PurchasesOffering): PurchaseOffering {
  return {
    identifier: offering.identifier,
    packages: offering.availablePackages.map(toPackage),
  };
}

function toPackage(pkg: PurchasesPackage): PurchasePackageSummary {
  return {
    id: pkg.identifier,
    identifier: pkg.identifier,
    productId: pkg.product.identifier,
    title: pkg.product.title,
    description: pkg.product.description,
    priceString: pkg.product.priceString,
    isSubscription: isSubscriptionPackage(pkg),
  };
}

function toCustomerInfo(info: CustomerInfo): CustomerPurchaseInfo {
  return {
    activeEntitlements: Object.keys(info.entitlements.active),
    managementUrl: info.managementURL,
  };
}

function packageMatches(pkg: PurchasesPackage, packageId: string): boolean {
  return pkg.identifier === packageId || pkg.product.identifier === packageId;
}

async function findPackage(
  sdk: PurchasesSdk,
  packageId: string | undefined,
  offeringIdentifier: string | undefined,
): Promise<PurchasesPackage | null> {
  const offerings = await sdk.getOfferings();
  const preferred = offeringIdentifier ? offerings.all[offeringIdentifier] : offerings.current;
  const pools = [
    ...(preferred ? [preferred] : []),
    ...Object.values(offerings.all).filter((offering) => offering !== preferred),
  ];

  if (packageId) {
    for (const offering of pools) {
      const match = offering.availablePackages.find((pkg) => packageMatches(pkg, packageId));
      if (match) {
        return match;
      }
    }
    return null;
  }

  for (const offering of pools) {
    const oneTime = offering.availablePackages.find((pkg) => !isSubscriptionPackage(pkg));
    if (oneTime) {
      return oneTime;
    }
  }
  return null;
}

function isUserCancelled(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'userCancelled' in error &&
    Boolean((error as { userCancelled?: boolean | null }).userCancelled)
  );
}
