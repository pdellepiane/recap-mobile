export type PurchasePackageSummary = {
  id: string;
  identifier: string;
  productId: string;
  title: string;
  description: string;
  priceString: string;
  isSubscription: boolean;
};

export type PurchaseOffering = {
  identifier: string;
  packages: PurchasePackageSummary[];
};

export type CustomerPurchaseInfo = {
  activeEntitlements: string[];
  managementUrl: string | null;
};

/** Non-secret snapshot of the purchases setup, for analytics/debugging release builds. */
export type PurchasesDiagnostics = {
  purchases_available: boolean;
  purchases_platform: string;
  /** A public SDK key for this platform reached the bundle. */
  purchases_key_present: boolean;
  /** `appl_`, `goog_` or `test_` — never the full key. */
  purchases_key_prefix: string | null;
  purchases_native_linked: boolean;
  purchases_offering: string;
  purchases_test_store: boolean;
};

export type PurchaseResult = {
  success: boolean;
  customerInfo: CustomerPurchaseInfo | null;
  userCancelled?: boolean;
};
