import type {
  CustomerPurchaseInfo,
  PurchaseOffering,
  PurchasePackageSummary,
  PurchaseResult,
  PurchasesDiagnostics,
} from './models';

/**
 * Store purchases used by Recap. One-time products only — no subscriptions.
 */
export type Purchases = {
  isAvailable(): boolean;
  /** Why purchases are (un)available — safe to send to analytics. */
  getDiagnostics(): PurchasesDiagnostics;
  /** Configures the store SDK. No-op when purchases are unavailable. */
  configure(appUserId?: string): Promise<void>;
  getOfferings(): Promise<PurchaseOffering[]>;
  /** One-time package from the configured offering, or the first non-subscription package. */
  getOneTimePackage(): Promise<PurchasePackageSummary | null>;
  purchasePackage(packageId: string): Promise<PurchaseResult>;
  restorePurchases(): Promise<PurchaseResult>;
  getCustomerInfo(): Promise<CustomerPurchaseInfo | null>;
  /** Returns the store customer to anonymous. No-op when purchases are unavailable. */
  logOut(): Promise<void>;
};
