/** @type {import('expo/config').ExpoConfig} */
const appJson = require('./app.json');

const appsFlyerDevKey = process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY;
const appsFlyerUniversalLinkDomains = process.env.EXPO_PUBLIC_APPSFLYER_UNIVERSAL_LINK_DOMAINS
  ? process.env.EXPO_PUBLIC_APPSFLYER_UNIVERSAL_LINK_DOMAINS.split(',')
      .map((domain) => domain.trim())
      .filter(Boolean)
  : [];
const appsFlyerOneLinkPathPrefix = process.env.EXPO_PUBLIC_APPSFLYER_ONELINK_PATH_PREFIX?.trim();

/** Set `EXPO_PUBLIC_APP_CLIP_ENABLED=true` to include the native App Clip target in iOS builds. */
const appClipEnabled = process.env.EXPO_PUBLIC_APP_CLIP_ENABLED === 'true';

const appClipInvocationHost =
  process.env.EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST?.trim() || 'clip.recap.sinenvolturas.com';

const APP_CLIP_PLUGINS = ['@bacons/apple-targets', './plugins/withClipTargetProductName'];

const plugins = (appJson.expo.plugins ?? []).filter(
  (plugin) => !APP_CLIP_PLUGINS.includes(typeof plugin === 'string' ? plugin : plugin[0]),
);

if (appClipEnabled) {
  plugins.push('@bacons/apple-targets', './plugins/withClipTargetProductName');
}

if (appsFlyerDevKey) {
  plugins.push([
    'react-native-appsflyer',
    {
      shouldUseStrictMode: false,
      shouldUsePurchaseConnector: false,
      preferAppsFlyerBackupRules: false,
    },
  ]);
  plugins.push('./plugins/withAppsFlyerAndroidOnNewIntent');
  plugins.push('./plugins/withAndroidBackupRulesManifestMerge');
}

function buildAndroidIntentFilters() {
  if (appsFlyerUniversalLinkDomains.length === 0) {
    return undefined;
  }

  const httpsFilters = appsFlyerUniversalLinkDomains.map((host) => ({
    action: 'VIEW',
    autoVerify: true,
    category: ['BROWSABLE', 'DEFAULT'],
    data: [
      {
        scheme: 'https',
        host,
        ...(appsFlyerOneLinkPathPrefix ? { pathPrefix: appsFlyerOneLinkPathPrefix } : {}),
      },
    ],
  }));

  return [
    ...httpsFilters,
    {
      action: 'VIEW',
      category: ['BROWSABLE', 'DEFAULT'],
      data: [{ scheme: appJson.expo.scheme ?? 'recap' }],
    },
  ];
}

const androidIntentFilters = buildAndroidIntentFilters();

const associatedDomainHosts = [
  ...appsFlyerUniversalLinkDomains,
  ...(appClipEnabled && appClipInvocationHost ? [appClipInvocationHost] : []),
].filter((host, index, all) => all.indexOf(host) === index);

const iosEntitlements = {
  ...(appJson.expo.ios?.entitlements ?? {}),
  ...(appClipEnabled
    ? { 'com.apple.security.application-groups': ['group.com.sinenvolturas.recap'] }
    : {}),
};

/** @param {import('expo/config').ConfigContext} ctx */
module.exports = ({ config }) => ({
  ...appJson.expo,
  ...config,
  ios: {
    ...appJson.expo.ios,
    ...(Object.keys(iosEntitlements).length > 0 ? { entitlements: iosEntitlements } : {}),
    ...(associatedDomainHosts.length > 0
      ? {
          associatedDomains: [
            ...associatedDomainHosts.map((domain) => `applinks:${domain}`),
            ...(appClipEnabled && appClipInvocationHost
              ? [`appclips:${appClipInvocationHost}`]
              : []),
          ],
        }
      : {}),
  },
  android: {
    ...appJson.expo.android,
    ...(androidIntentFilters
      ? {
          intentFilters: androidIntentFilters,
        }
      : {}),
  },
  plugins,
});
