import { logLaunchDeviceId } from '../../data/logLaunchDeviceId';
import { useEffect } from 'react';

/** Prints device ID to Metro once on app launch (dev only). */
export function useLaunchDeviceId() {
  useEffect(() => {
    void logLaunchDeviceId();
  }, []);
}
