import type { Purchases } from './Purchases';
import { PurchaseFailedError, PurchasesUnavailableError } from './errors';
import type {
  CustomerPurchaseInfo,
  PurchaseOffering,
  PurchasePackageSummary,
  PurchaseResult,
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
  private starting: Promise<void> | null = null;

  constructor(config: RevenueCatConfig) {
    this.iosApiKey = blankToUndefined(config.iosApiKey);
    this.androidApiKey = blankToUndefined(config.androidApiKey);
    this.testApiKey = blankToUndefined(config.testApiKey);
    this.offeringIdentifier = blankToUndefined(config.offeringIdentifier);
    this.packageIdentifier = blankToUndefined(config.packageIdentifier);
  }

  isAvailable(): boolean {
    return this.platformKey() != null && nativePurchasesLinked();
  }

  async configure(appUserId?: string): Promise<void> {
    if (!this.isAvailable()) {
      return;
    }
    if (!this.starting) {
      this.starting = this.start(appUserId).catch((error: unknown) => {
        this.starting = null;
        throw error;
      });
    }
    await this.starting;
    if (appUserId) {
      await this.identify(appUserId);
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
      if (this.offeringIdentifier) {
        const preferred = offerings.all[this.offeringIdentifier];
        if (preferred) {
          return [toOffering(preferred)];
        }
        return [];
      }
      if (offerings.current) {
        return [toOffering(offerings.current)];
      }
      return Object.values(offerings.all).map(toOffering);
    } catch (error) {
      if (__DEV__) {
        console.warn('[RevenueCatPurchases] getOfferings failed', error);
      }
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
    const selected = await findPackage(sdk, this.packageIdentifier, this.offeringIdentifier);
    return selected ? toPackage(selected) : null;
  }

  async purchasePackage(packageId: string): Promise<PurchaseResult> {
    this.assertAvailable();
    await this.configure();
    const sdk = loadPurchases();
    if (!sdk) {
      throw new PurchasesUnavailableError();
    }
    const selected = await findPackage(sdk, packageId, this.offeringIdentifier);
    if (!selected) {
      throw new PurchaseFailedError(new Error(`Unknown package ${packageId}`));
    }
    if (isSubscriptionPackage(selected)) {
      throw new PurchaseFailedError(new Error(`Package ${packageId} is a subscription`));
    }
    try {
      const { customerInfo } = await sdk.purchasePackage(selected);
      return { success: true, customerInfo: toCustomerInfo(customerInfo) };
    } catch (error) {
      if (isUserCancelled(error)) {
        return { success: false, customerInfo: null, userCancelled: true };
      }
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
    return toCustomerInfo(await sdk.getCustomerInfo());
  }

  async logOut(): Promise<void> {
    if (!this.isAvailable()) {
      return;
    }
    try {
      await this.configure();
      const sdk = loadPurchases();
      if (!sdk || (await sdk.isAnonymous())) {
        return;
      }
      await sdk.logOut();
    } catch {
      // Signing out of the app still succeeds if RevenueCat rejects logOut.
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
