import { isAppsFlyerConfigured } from './isAppsFlyerConfigured';
import appsFlyer from 'react-native-appsflyer';

const RETRY_DELAYS_MS = [0, 500, 1500, 3000, 5000];

function fetchAppsFlyerDeviceIdOnce(): Promise<string | null> {
  return new Promise((resolve) => {
    appsFlyer.getAppsFlyerUID((error, uid) => {
      if (error || !uid?.trim()) {
        resolve(null);
        return;
      }
      resolve(uid.trim());
    });
  });
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Returns the AppsFlyer UID for this install (after SDK init). Retries while SDK warms up. */
export async function fetchAppsFlyerDeviceId(): Promise<string | null> {
  if (!isAppsFlyerConfigured()) {
    return null;
  }

  for (const delayMs of RETRY_DELAYS_MS) {
    if (delayMs > 0) {
      await wait(delayMs);
    }

    const id = await fetchAppsFlyerDeviceIdOnce();
    if (id) {
      return id;
    }
  }

  return null;
}
