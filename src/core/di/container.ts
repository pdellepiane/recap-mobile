import analytics from '@/src/core/analytics';
import {
  apiBaseUrl,
  revenueCatAndroidKey,
  revenueCatIosKey,
  revenueCatOffering,
  revenueCatPackage,
  revenueCatTestKey,
  revenueCatUseTestStore,
  sentryDsn,
  sentryEnvironment,
} from '@/src/core/config/appEnvironment';
import { FetchHttpClient } from '@/src/core/http/FetchHttpClient';
import { getAuthAccessToken } from '@/src/core/http/authSession';
import { RevenueCatPurchases, type Purchases } from '@/src/packages/purchases/src';
import { AuthRepository } from '@/src/features/auth/data/repositories/AuthRepository';
import { getPersistedAccessToken } from '@/src/features/auth/data/sessionStorage';
import { ClipRepository } from '@/src/features/clip/data/repositories/ClipRepository';
import { EventRepository } from '@/src/features/events/data/repositories/EventRepository';
import { NotificationRepository } from '@/src/features/notifications/data/repositories/NotificationRepository';
import { SentryErrorReporter, type ErrorReporter } from '@/src/packages/sentry';

/**
 * Email OTP + JWT + logout and authenticated event endpoints use the API selected at build time.
 * Event detail merges {@link EventRepository.getLocalEventById} (home cache) with GET /api/events/:id.
 */
/**
 * Bearer token for authenticated API calls: prefers in-memory JWT, then SecureStore
 * so logout (and future bearer endpoints) still send the stored token after a cold start.
 */
async function authAccessTokenForRequests(): Promise<string | null> {
  const fromMemory = getAuthAccessToken()?.trim();
  if (fromMemory) {
    return fromMemory;
  }
  const fromStore = await getPersistedAccessToken();
  return fromStore?.trim() ?? null;
}

const authHttp = new FetchHttpClient(apiBaseUrl, { getAccessToken: authAccessTokenForRequests });

const eventsApi = new FetchHttpClient(apiBaseUrl, { getAccessToken: authAccessTokenForRequests });

export const errorReporter: ErrorReporter = new SentryErrorReporter({
  dsn: sentryDsn,
  environment: sentryEnvironment,
});

export const authRepository = new AuthRepository(authHttp);
export const clipRepository = new ClipRepository(authHttp);
export const eventRepository = new EventRepository(eventsApi);
export const notificationRepository = new NotificationRepository(authHttp);
export const purchases: Purchases = new RevenueCatPurchases({
  iosApiKey: revenueCatIosKey,
  androidApiKey: revenueCatAndroidKey,
  testApiKey: revenueCatUseTestStore ? revenueCatTestKey : undefined,
  offeringIdentifier: revenueCatOffering,
  packageIdentifier: revenueCatPackage,
  onError: (error, context) => {
    errorReporter.captureException(error, { ...context, area: 'purchases' });
    void analytics.trackEvent(analytics.events.purchases_error, {
      what: 'purchases_error',
      why: String(context.operation ?? 'unknown'),
      ...context,
    });
  },
});
