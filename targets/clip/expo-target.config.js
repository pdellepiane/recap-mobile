/**
 * Native SwiftUI App Clip (`exportJs: false`).
 *
 * Layout mirrors the Expo feature layers:
 *   RecapClipApp.swift     → composition root
 *   domain/                → entities (no UI / I/O)
 *   data/                  → Keychain, URL parse, guest API
 *   presentation/          → SwiftUI screens + session controller + copy
 *
 * @type {import('@bacons/apple-targets/app.plugin').ConfigFunction}
 */
module.exports = (config) => {
  const clipHost =
    process.env.EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST?.trim() ||
    'clip.recap.sinenvolturas.com';
  const groups =
    config.ios?.entitlements?.['com.apple.security.application-groups'] ??
    ['group.com.sinenvolturas.recap'];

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
    frameworks: ['SwiftUI', 'AVFoundation', 'UIKit'],
    icon: '../../assets/images/icon.png',
    colors: {
      $accent: 'FF6B35',
      $widgetBackground: '111111',
    },
    entitlements: {
      'com.apple.security.application-groups': groups,
      'com.apple.developer.associated-domains': [`appclips:${clipHost}`, `applinks:${clipHost}`],
    },
    infoPlist: {
      NSCameraUsageDescription:
        'Recap usa la cámara para que tomes fotos durante el evento.',
      NSAppClip: {
        NSAppClipRequestEphemeralUserNotification: false,
        NSAppClipRequestLocationConfirmation: false,
      },
      UILaunchScreen: {},
      CFBundleDisplayName: 'Recap Clip',
      CFBundleName: 'Recap Clip',
    },
  };
};
