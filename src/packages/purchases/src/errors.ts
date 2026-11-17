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

/** Flat, analytics-safe summary of a store/RevenueCat error. */
export type PurchasesErrorDetails = {
  /** RevenueCat numeric `PURCHASES_ERROR_CODE`, as a string. */
  error_code: string | null;
  /** RevenueCat readable code, e.g. `ConfigurationError`, `StoreProblemError`. */
  error_readable_code: string | null;
  error_message: string;
  /** StoreKit / Play Billing message underneath the RevenueCat error. */
  error_underlying_message: string | null;
};

/**
 * Extracts RevenueCat error fields (unwrapping `PurchaseFailedError`) so they can
 * be sent to Sentry/Mixpanel as plain strings.
 */
export function describePurchasesError(error: unknown): PurchasesErrorDetails {
  const source = error instanceof PurchaseFailedError && error.cause != null ? error.cause : error;
  if (typeof source !== 'object' || source === null) {
    return {
      error_code: null,
      error_readable_code: null,
      error_message: String(source),
      error_underlying_message: null,
    };
  }
  const value = source as {
    code?: unknown;
    message?: unknown;
    readableErrorCode?: unknown;
    underlyingErrorMessage?: unknown;
    userInfo?: { readableErrorCode?: unknown } | null;
  };
  return {
    error_code: value.code != null ? String(value.code) : null,
    error_readable_code: stringOrNull(value.userInfo?.readableErrorCode ?? value.readableErrorCode),
    error_message: stringOrNull(value.message) ?? 'Unknown purchases error',
    error_underlying_message: stringOrNull(value.underlyingErrorMessage),
  };
}

function stringOrNull(value: unknown): string | null {
  return typeof value === 'string' && value.trim() ? value : null;
}
