/** @type {import('expo/config').ExpoConfig} */
const appJson = require('./app.json');

const appsFlyerDevKey = process.env.EXPO_PUBLIC_APPSFLYER_DEV_KEY;
const appsFlyerUniversalLinkDomains = process.env.EXPO_PUBLIC_APPSFLYER_UNIVERSAL_LINK_DOMAINS
  ? process.env.EXPO_PUBLIC_APPSFLYER_UNIVERSAL_LINK_DOMAINS.split(',')
      .map((domain) => domain.trim())
      .filter(Boolean)
  : [];
const appsFlyerOneLinkPathPrefix = process.env.EXPO_PUBLIC_APPSFLYER_ONELINK_PATH_PREFIX?.trim();

const appClipInvocationHost =
  process.env.EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST?.trim() || 'clip.recap.sinenvolturas.com';

const plugins = [...(appJson.expo.plugins ?? [])];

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
  plugins.push([
    './plugins/withClipAppsFlyerPod',
    {
      devKey: appsFlyerDevKey,
      appId: process.env.EXPO_PUBLIC_APPSFLYER_APP_ID?.trim(),
    },
  ]);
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
  ...(appClipInvocationHost ? [appClipInvocationHost] : []),
].filter((host, index, all) => all.indexOf(host) === index);

/** @param {import('expo/config').ConfigContext} ctx */
module.exports = ({ config }) => ({
  ...appJson.expo,
  ...config,
  ios: {
    ...appJson.expo.ios,
    ...(associatedDomainHosts.length > 0
      ? {
          associatedDomains: [
            ...associatedDomainHosts.map((domain) => `applinks:${domain}`),
            // Parent must advertise App Clip association for the invocation host.
            ...(appClipInvocationHost ? [`appclips:${appClipInvocationHost}`] : []),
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
