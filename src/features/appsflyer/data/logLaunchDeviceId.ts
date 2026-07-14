import { getDeviceId } from './getDeviceId';

let hasLoggedLaunchDeviceId = false;

/** Logs expo-application device ID once on app launch (dev only). */
export async function logLaunchDeviceId(): Promise<void> {
  if (!__DEV__ || hasLoggedLaunchDeviceId) {
    return;
  }

  const deviceId = await getDeviceId();
  if (!deviceId) {
    console.warn('[Recap] Device ID unavailable on this platform/build.');
    return;
  }

  hasLoggedLaunchDeviceId = true;
  console.log('[Recap] Device ID:', deviceId);
}
