import { errorReporter, purchases } from '@/src/core/di/container';
import type { PurchasePackageSummary } from '@/src/packages/purchases/src';
import { PurchasesUnavailableError } from '@/src/packages/purchases/src';

/**
 * One-time guest pass. Consumable — each paid create buys again.
 * Subscriptions are rejected by the purchases adapter.
 */
export type CreateEventPurchaseResult = 'unavailable' | 'purchased' | 'cancelled' | 'failed';

export function isCreateEventPurchaseAvailable(): boolean {
  return purchases.isAvailable();
}

function isPricedOneTime(pkg: PurchasePackageSummary): boolean {
  return !pkg.isSubscription && pkg.priceString.trim().length > 0;
}

async function listOneTimePackages(): Promise<PurchasePackageSummary[]> {
  if (!isCreateEventPurchaseAvailable()) {
    return [];
  }
  await purchases.configure();
  const offerings = await purchases.getOfferings();
  const packages = offerings.flatMap((offering) => offering.packages);
  if (__DEV__) {
    console.log(
      '[createEventPurchase] offerings',
      offerings.map((offering) => ({
        id: offering.identifier,
        packages: offering.packages.map((pkg) => ({
          id: pkg.identifier,
          productId: pkg.productId,
          price: pkg.priceString,
          subscription: pkg.isSubscription,
        })),
      })),
    );
  }
  const priced = packages.filter(isPricedOneTime);
  if (priced.length === 0) {
    // Release builds swallow this silently; surface it so TestFlight/prod issues are visible.
    errorReporter.captureMessage('RevenueCat returned no priced one-time packages', 'warning', {
      offerings: offerings.map((offering) => ({
        id: offering.identifier,
        packages: offering.packages.map((pkg) => `${pkg.productId}=${pkg.priceString || '∅'}`),
      })),
    });
  }
  return priced;
}

function packageMatchesProduct(pkg: PurchasePackageSummary, productId: string): boolean {
  return pkg.productId === productId || pkg.identifier === productId;
}

/** Store price strings keyed by RevenueCat product id and package identifier. */
export async function getCreateEventProductPrices(): Promise<Record<string, string>> {
  if (!isCreateEventPurchaseAvailable()) {
    return {};
  }
  const prices: Record<string, string> = {};
  for (const pkg of await listOneTimePackages()) {
    prices[pkg.productId] = pkg.priceString;
    prices[pkg.identifier] = pkg.priceString;
  }
  if (__DEV__ && Object.keys(prices).length === 0) {
    console.warn(
      '[createEventPurchase] No priced packages from StoreKit. ' +
        'isAvailable only means SDK key + native module. ' +
        'Check App Store Connect: Paid Apps Agreement, tax/banking, and IAP Ready to Submit / Approved.',
    );
  }
  return prices;
}

export async function getCreateEventPlanOffer(
  productId: string | null | undefined,
): Promise<PurchasePackageSummary | null> {
  const id = productId?.trim() ?? '';
  if (!id || !isCreateEventPurchaseAvailable()) {
    return null;
  }
  return (await listOneTimePackages()).find((pkg) => packageMatchesProduct(pkg, id)) ?? null;
}

export async function purchaseCreateEventPass(
  appUserId?: string,
  productId?: string | null,
): Promise<CreateEventPurchaseResult> {
  if (!isCreateEventPurchaseAvailable()) {
    return 'unavailable';
  }
  try {
    await purchases.configure(appUserId);
    const offer = productId
      ? await getCreateEventPlanOffer(productId)
      : await purchases.getOneTimePackage();
    if (!offer) {
      return 'unavailable';
    }
    const result = await purchases.purchasePackage(offer.identifier);
    if (result.userCancelled) {
      return 'cancelled';
    }
    return result.success ? 'purchased' : 'failed';
  } catch (error) {
    if (error instanceof PurchasesUnavailableError) {
      return 'unavailable';
    }
    if (__DEV__) {
      console.warn('[createEventPurchase] purchase failed', error);
    }
    return 'failed';
  }
}
