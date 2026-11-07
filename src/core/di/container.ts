import {
  apiBaseUrl,
  revenueCatAndroidKey,
  revenueCatIosKey,
  revenueCatOffering,
  revenueCatPackage,
  revenueCatTestKey,
  revenueCatUseTestStore,
} from '@/src/core/config/appEnvironment';
import { FetchHttpClient } from '@/src/core/http/FetchHttpClient';
import { getAuthAccessToken } from '@/src/core/http/authSession';
import { RevenueCatPurchases, type Purchases } from '@/src/core/purchases';
import { AuthRepository } from '@/src/features/auth/data/repositories/AuthRepository';
import { ClipRepository } from '@/src/features/clip/data/repositories/ClipRepository';
import { getPersistedAccessToken } from '@/src/features/auth/data/sessionStorage';
import { EventRepository } from '@/src/features/events/data/repositories/EventRepository';
import { NotificationRepository } from '@/src/features/notifications/data/repositories/NotificationRepository';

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
});
