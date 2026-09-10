const { withPodfile } = require('@expo/config-plugins');
const { upsertRecapClipPod } = require('./clipPodfile');

/** Matches mixpanel-react-native 3.3.0 (`Mixpanel-swift` 5.2.0). */
const MIXPANEL_POD_VERSION = '5.2.0';
const POD_SENTINEL = '# recap-clip-mixpanel-pod';
const MIXPANEL_POD = `pod 'Mixpanel-swift', '${MIXPANEL_POD_VERSION}'`;

/**
 * Links Mixpanel-swift to the native Swift App Clip target.
 * RecapClip is a separate CocoaPods target from the main Recap app.
 */
function withClipMixpanelPod(config) {
  return withPodfile(config, (config) => {
    config.modResults.contents = upsertRecapClipPod(config.modResults.contents, {
      sentinel: POD_SENTINEL,
      podLine: MIXPANEL_POD,
    });
    return config;
  });
}

module.exports = withClipMixpanelPod;
