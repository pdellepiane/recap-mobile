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

export type PurchaseResult = {
  success: boolean;
  customerInfo: CustomerPurchaseInfo | null;
  userCancelled?: boolean;
};
