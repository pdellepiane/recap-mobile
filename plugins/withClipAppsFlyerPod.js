const { withMod, withPodfile } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');
const { upsertRecapClipPod } = require('./clipPodfile');

/** Matches react-native-appsflyer 6.18.x native dependency. */
const APPSFLYER_POD_VERSION = '6.18.0';
const CLIP_INFOPLIST = 'INFOPLIST_FILE = ../targets/clip/Info.plist;';
const POD_SENTINEL = '# recap-clip-appsflyer-pod';
const APPSFLYER_POD = `pod 'AppsFlyerFramework', '${APPSFLYER_POD_VERSION}'`;

/**
 * Links AppsFlyerFramework to the native Swift App Clip target.
 *
 * apple-targets names the Xcode target `RecapClip` (from expo-target.config `name`),
 * while `targets/clip/pods.rb` would register a mismatched `clip` CocoaPods target.
 */
function withClipAppsFlyerPod(config) {
  return withPodfile(config, (config) => {
    config.modResults.contents = upsertRecapClipPod(config.modResults.contents, {
      sentinel: POD_SENTINEL,
      podLine: APPSFLYER_POD,
    });
    return config;
  });
}

function injectClipAppsFlyerInfoPlistKeys(text, { devKey, appId }) {
  if (text.includes('INFOPLIST_KEY_AppsFlyerDevKey')) {
    return text;
  }

  const lines = [
    CLIP_INFOPLIST,
    'INFOPLIST_KEY_AppsFlyerAppClip = YES;',
    `INFOPLIST_KEY_AppsFlyerDevKey = "${devKey}";`,
  ];
  if (appId) {
    lines.push(`INFOPLIST_KEY_AppsFlyerAppleAppID = "${appId}";`);
  }

  return text.replaceAll(CLIP_INFOPLIST, lines.join('\n\t\t\t\t'));
}

/** Runs after apple-targets writes `project.pbxproj`. */
function withClipAppsFlyerInfoPlistKeys(config, { devKey, appId }) {
  return withMod(config, {
    platform: 'ios',
    mod: 'finalized',
    async action(config) {
      const pbxprojPath = path.join(
        config.modRequest.platformProjectRoot,
        `${config.modRequest.projectName}.xcodeproj`,
        'project.pbxproj',
      );
      if (!fs.existsSync(pbxprojPath)) {
        return config;
      }

      const text = fs.readFileSync(pbxprojPath, 'utf8');
      const next = injectClipAppsFlyerInfoPlistKeys(text, { devKey, appId });
      if (next !== text) {
        fs.writeFileSync(pbxprojPath, next);
      }

      return config;
    },
  });
}

/**
 * @param {import('expo/config').ExpoConfig} config
 * @param {{ devKey?: string; appId?: string }} props
 */
function withClipAppsFlyer(config, props = {}) {
  const devKey = props.devKey?.trim();
  const appId = props.appId?.trim();
  if (!devKey) {
    return config;
  }

  config = withClipAppsFlyerPod(config);
  config = withClipAppsFlyerInfoPlistKeys(config, { devKey, appId });
  return config;
}

module.exports = withClipAppsFlyer;
