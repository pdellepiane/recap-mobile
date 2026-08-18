const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const DISPLAY_NAME = 'Recap Clip';
const PRODUCT_NAME = 'RecapClip';
const DISPLAY_NAME_SENTINEL = '__RECAP_CLIP_DISPLAY_NAME__';
const CLIP_BUNDLE_SUFFIX = '.Clip';

/**
 * apple-targets writes EAS `appExtensions` without `parentBundleIdentifier`.
 * App Clip App IDs must name the parent or Apple rejects capability sync
 * (`parentBundleId` is required).
 */
function withClipEasParentBundle(config) {
  const parent = config.ios?.bundleIdentifier;
  const extensions = config.extra?.eas?.build?.experimental?.ios?.appExtensions;
  if (!parent || !Array.isArray(extensions)) {
    return config;
  }
  for (const ext of extensions) {
    if (
      ext?.targetName === PRODUCT_NAME ||
      ext?.bundleIdentifier === `${parent}${CLIP_BUNDLE_SUFFIX}`
    ) {
      ext.parentBundleIdentifier = parent;
    }
  }
  return config;
}

/**
 * apple-targets uses `name` as TARGET_NAME and PRODUCT_NAME=$(TARGET_NAME).
 * A space in that name makes xcpretty print `Recap\\ Clip.app`, which Expo CLI
 * then treats as a literal path and fails to launch. Keep the home-screen
 * label via CFBundleDisplayName; force the product/target id to RecapClip.
 */
function withClipTargetProductName(config) {
  config = withClipEasParentBundle(config);
  return withDangerousMod(config, [
    'ios',
    async (config) => {
      const pbxprojPath = path.join(
        config.modRequest.platformProjectRoot,
        `${config.modRequest.projectName}.xcodeproj`,
        'project.pbxproj',
      );
      if (!fs.existsSync(pbxprojPath)) {
        return config;
      }

      let text = fs.readFileSync(pbxprojPath, 'utf8');
      text = text.replaceAll(
        `INFOPLIST_KEY_CFBundleDisplayName = "${DISPLAY_NAME}"`,
        DISPLAY_NAME_SENTINEL,
      );
      text = text.replaceAll(`${DISPLAY_NAME}.app`, `${PRODUCT_NAME}.app`);
      text = text.replaceAll(`"${DISPLAY_NAME}"`, PRODUCT_NAME);
      text = text.replaceAll(DISPLAY_NAME, PRODUCT_NAME);
      text = text.replaceAll(
        DISPLAY_NAME_SENTINEL,
        `INFOPLIST_KEY_CFBundleDisplayName = "${DISPLAY_NAME}"`,
      );
      fs.writeFileSync(pbxprojPath, text);
      return config;
    },
  ]);
}

module.exports = withClipTargetProductName;
