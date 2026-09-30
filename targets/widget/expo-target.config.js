/**
 * WidgetKit extension that hosts Recap Live Activities.
 *
 * @type {import('@bacons/apple-targets/app.plugin').ConfigFunction}
 */
module.exports = (config) => {
  const groups = config.ios?.entitlements?.['com.apple.security.application-groups'] ?? [
    'group.com.sinenvolturas.recap',
  ];

  return {
    type: 'widget',
    name: 'RecapWidget',
    displayName: 'Recap',
    bundleIdentifier: '.widget',
    deploymentTarget: '16.2',
    frameworks: ['SwiftUI', 'WidgetKit', 'ActivityKit'],
    images: {
      recapLogo: '../clip/Assets.xcassets/AppIcon.appiconset/App-Icon-83.5x83.5@2x.png',
    },
    colors: {
      $accent: 'CCFF2D',
      $widgetBackground: '222222',
      recapAccent: 'CCFF2D',
      recapBackground: '222222',
      recapCream: 'FAEFEF',
      recapBrand: '8942FE',
    },
    entitlements: {
      'com.apple.security.application-groups': groups,
    },
  };
};
