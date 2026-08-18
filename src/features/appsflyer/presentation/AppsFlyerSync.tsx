import { isAppsFlyerConfigured } from '../data/isAppsFlyerConfigured';
import { enqueueNotificationAction } from '@/src/navigation/pendingNotificationAction';
import { resolveActionPathFromAppsFlyerDeepLink } from '@/src/navigation/resolveAppsFlyerActionPath';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import appsFlyer from 'react-native-appsflyer';

/**
 * Initializes AppsFlyer SDK and routes OneLink / UDL opens into the same action queue
 * used by push notifications and custom-scheme deeplinks.
 */
export function AppsFlyerSync() {
  useEffect(() => {
    if (!isAppsFlyerConfigured()) {
      return undefined;
    }

    const devKey = process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY!.trim();
    const appId = process.env.EXPO_PUBLIC_APPSFLYER_APP_ID?.trim();

    const onDeepLinkCanceller = appsFlyer.onDeepLink((result) => {
      const actionPath = resolveActionPathFromAppsFlyerDeepLink(result);
      if (actionPath) {
        enqueueNotificationAction(actionPath);
      }
    });

    appsFlyer.initSdk(
      {
        devKey,
        ...(Platform.OS === 'ios' && appId ? { appId } : {}),
        isDebug: __DEV__,
        onInstallConversionDataListener: false,
        onDeepLinkListener: true,
        timeToWaitForATTUserAuthorization: 10,
      },
      () => {},
      (error) => {
        if (__DEV__) {
          console.warn('[Recap] AppsFlyer init failed:', error);
        }
      },
    );

    return () => {
      onDeepLinkCanceller?.();
    };
  }, []);

  return null;
}
