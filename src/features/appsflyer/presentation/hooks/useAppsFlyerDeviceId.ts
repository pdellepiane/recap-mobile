import { fetchAppsFlyerDeviceId } from '../../data/fetchAppsFlyerDeviceId';
import { useCallback, useState } from 'react';

/**
 * Reads the AppsFlyer install UID. Call `refresh()` after `appsFlyer.initSdk` succeeds.
 */
export function useAppsFlyerDeviceId() {
  const [deviceId, setDeviceId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const id = await fetchAppsFlyerDeviceId();
    if (id) {
      setDeviceId(id);
    }
    return id;
  }, []);

  return {
    deviceId,
    refresh,
  };
}
