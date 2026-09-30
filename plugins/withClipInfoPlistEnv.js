const { withDangerousMod } = require('@expo/config-plugins');
const expoPlist = require('@expo/plist');
const plist = expoPlist.parse ? expoPlist : expoPlist.default;
const fs = require('fs');
const path = require('path');

const PRODUCTION_API_BASE_URL = 'https://api.somosrecap.com';

function resolveApiBaseUrl() {
  const fromEnv = process.env.EXPO_PUBLIC_API_BASE_URL?.trim().replace(/\/+$/, '');
  if (fromEnv) {
    return fromEnv;
  }
  if (process.env.EAS_BUILD) {
    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL is required for EAS builds. The App Clip ships RecapAPIBaseURL from this value.',
    );
  }
  return PRODUCTION_API_BASE_URL;
}

function resolveApiTarget(apiBaseUrl) {
  const fromEnv = process.env.EXPO_PUBLIC_API_TARGET?.trim().toLowerCase();
  if (fromEnv === 'dev' || fromEnv === 'production') {
    return fromEnv;
  }
  try {
    const host = new URL(apiBaseUrl).host.toLowerCase();
    return host.includes('dev.') ? 'dev' : 'production';
  } catch {
    return 'production';
  }
}

function applyClipInfoPlistEnv(info) {
  const apiBaseUrl = resolveApiBaseUrl();
  info.RecapAPIBaseURL = apiBaseUrl;
  info.RecapAPITarget = resolveApiTarget(apiBaseUrl);

  const mixpanelToken = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN?.trim();
  if (mixpanelToken) {
    info.RecapMixpanelToken = mixpanelToken;
  }
  const mixpanelServerUrl = process.env.EXPO_PUBLIC_MIXPANEL_SERVER_URL?.trim();
  if (mixpanelServerUrl) {
    info.RecapMixpanelServerURL = mixpanelServerUrl.replace(/\/+$/, '');
  }

  const clipHost =
    process.env.EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST?.trim() || 'clip.recap.sinenvolturas.com';
  info.RecapClipInvocationHost = clipHost;
  info.NSSupportsLiveActivities = true;
  return info;
}

/**
 * The Clip Xcode target uses `INFOPLIST_FILE = ../targets/clip/Info.plist`.
 * `@bacons/apple-targets` does not write `expo-target.config.js` `infoPlist` into
 * that file, so Store builds were shipping the committed dev RecapAPIBaseURL.
 */
function withClipInfoPlistEnv(config) {
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const plistPath = path.join(config.modRequest.projectRoot, 'targets/clip/Info.plist');
      if (!fs.existsSync(plistPath)) {
        return config;
      }
      const parsed = plist.parse(fs.readFileSync(plistPath, 'utf8'));
      fs.writeFileSync(plistPath, plist.build(applyClipInfoPlistEnv(parsed)));
      return config;
    },
  ]);
}

module.exports = withClipInfoPlistEnv;
