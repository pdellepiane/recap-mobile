/**
 * Native SwiftUI App Clip (`exportJs: false`).
 *
 * Layout mirrors the Expo feature layers:
 *   RecapClipApp.swift     → composition root
 *   domain/                → entities (no UI / I/O)
 *   data/                  → Keychain, URL parse, HTTP, clip event repository
 *   presentation/          → SwiftUI screens + session controller + copy
 *
 * @type {import('@bacons/apple-targets/app.plugin').ConfigFunction}
 */
module.exports = (config) => {
  const clipHost =
    process.env.EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST?.trim() || 'clip.recap.sinenvolturas.com';
  const apiBaseUrl =
    process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '') ||
    'https://api.somosrecap.com';
  const apiTarget =
    process.env.EXPO_PUBLIC_API_TARGET?.trim().toLowerCase() === 'production'
      ? 'production'
      : process.env.EXPO_PUBLIC_API_TARGET?.trim().toLowerCase() === 'dev'
        ? 'dev'
        : apiBaseUrl.includes('dev.')
          ? 'dev'
          : 'production';
  const mixpanelToken = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN?.trim() || '';
  const mixpanelServerUrl =
    process.env.EXPO_PUBLIC_MIXPANEL_SERVER_URL?.trim() || 'https://api.mixpanel.com';
  const oneLinkHosts = process.env.EXPO_PUBLIC_APPSFLYER_UNIVERSAL_LINK_DOMAINS
    ? process.env.EXPO_PUBLIC_APPSFLYER_UNIVERSAL_LINK_DOMAINS.split(',')
        .map((domain) => domain.trim())
        .filter(Boolean)
    : ['apprecap.onelink.me'];
  const associatedDomains = [
    `appclips:${clipHost}`,
    `applinks:${clipHost}`,
    ...oneLinkHosts.flatMap((host) => [`appclips:${host}`, `applinks:${host}`]),
  ].filter((value, index, all) => all.indexOf(value) === index);
  const groups = config.ios?.entitlements?.['com.apple.security.application-groups'] ?? [
    'group.com.sinenvolturas.recap',
  ];

  return {
    type: 'clip',
    // No spaces: Expo CLI treats xcpretty’s `Recap\ Clip.app` as a literal path.
    name: 'RecapClip',
    displayName: 'Recap Clip',
    /** Match Apple App ID product `Clip` → com.sinenvolturas.recap.Clip */
    bundleIdentifier: '.Clip',
    deploymentTarget: '16.0',
    /** Native Swift only — do NOT embed React Native / Hermes. */
    exportJs: false,
    frameworks: ['SwiftUI', 'AVFoundation', 'UIKit', 'PhotosUI', 'StoreKit', 'CryptoKit', 'ActivityKit'],
    icon: '../../assets/images/icon.png',
    colors: {
      $accent: 'FF6B35',
      $widgetBackground: '111111',
    },
    entitlements: {
      'com.apple.security.application-groups': groups,
      'com.apple.developer.associated-domains': associatedDomains,
    },
    infoPlist: {
      RecapAPIBaseURL: apiBaseUrl,
      RecapAPITarget: apiTarget,
      RecapMixpanelToken: mixpanelToken,
      RecapMixpanelServerURL: mixpanelServerUrl,
      RecapClipInvocationHost: clipHost,
      NSSupportsLiveActivities: true,
      NSCameraUsageDescription: 'Recap usa la cámara para que tomes fotos durante el evento.',
      NSAppClip: {
        NSAppClipRequestEphemeralUserNotification: false,
        NSAppClipRequestLocationConfirmation: false,
      },
      UILaunchScreen: {},
      CFBundleDisplayName: 'Recap Clip',
      CFBundleName: 'Recap Clip',
      UIAppFonts: [
        'PlusJakartaSans-Regular.ttf',
        'PlusJakartaSans-Medium.ttf',
        'PlusJakartaSans-SemiBold.ttf',
        'PlusJakartaSans-Bold.ttf',
        'Signika-Regular.ttf',
        'Signika-Light.ttf',
        'Signika-SemiBold.ttf',
      ],
    },
  };
};
