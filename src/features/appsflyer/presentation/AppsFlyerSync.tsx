import { isAppsFlyerConfigured } from '../data/isAppsFlyerConfigured';
import { resolveActionPathFromAppsFlyerDeepLink } from '@/src/navigation/resolveAppsFlyerActionPath';
import { usePendingAppActionNavigation } from '@/src/navigation/usePendingAppActionNavigation';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import appsFlyer from 'react-native-appsflyer';

/**
 * Initializes AppsFlyer SDK and routes OneLink / UDL opens into the same action queue
 * used by push notifications and custom-scheme deeplinks.
 */
export function AppsFlyerSync() {
  const { enqueueAction } = usePendingAppActionNavigation();

  useEffect(() => {
    if (!isAppsFlyerConfigured()) {
      return undefined;
    }

    const devKey = process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY!.trim();
    console.log('devKey', devKey);
    const appId = process.env.EXPO_PUBLIC_APPSFLYER_APP_ID?.trim();

    const onDeepLinkCanceller = appsFlyer.onDeepLink((result) => {
      const actionPath = resolveActionPathFromAppsFlyerDeepLink(result);
      console.log('actionPath', actionPath);
      if (actionPath) {
        enqueueAction(actionPath);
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
  }, [enqueueAction]);

  return null;
}
