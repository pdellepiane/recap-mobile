export class PurchasesUnavailableError extends Error {
  constructor() {
    super('Purchases are not available (RevenueCat keys are not configured).');
  }
}

export class PurchaseFailedError extends Error {
  constructor(cause?: unknown) {
    super('Purchase failed');
    this.cause = cause;
  }
}
