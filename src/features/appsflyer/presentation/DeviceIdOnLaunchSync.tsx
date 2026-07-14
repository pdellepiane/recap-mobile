import { useLaunchDeviceId } from './hooks/useLaunchDeviceId';

/** Dev-only: logs AppsFlyer UID or native install ID on launch. */
export function DeviceIdOnLaunchSync() {
  useLaunchDeviceId();
  return null;
}
