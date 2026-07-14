const { withAndroidManifest } = require('@expo/config-plugins');

const REPLACED_ATTRIBUTES = ['android:fullBackupContent', 'android:dataExtractionRules'];

function mergeToolsReplace(existingValue) {
  const existingAttributes = existingValue
    ? existingValue
        .split(',')
        .map((attribute) => attribute.trim())
        .filter(Boolean)
    : [];

  return [...new Set([...existingAttributes, ...REPLACED_ATTRIBUTES])].join(',');
}

/**
 * expo-secure-store and AppsFlyer both declare Android backup/data extraction XML.
 * Keep the app-level SecureStore rules and make the manifest merger replace library values.
 */
function withAndroidBackupRulesManifestMerge(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    manifest.$ = {
      ...(manifest.$ ?? {}),
      'xmlns:tools': 'http://schemas.android.com/tools',
    };

    const application = manifest.application?.[0];
    if (application) {
      application.$ = {
        ...(application.$ ?? {}),
        'tools:replace': mergeToolsReplace(application.$?.['tools:replace']),
      };
    }

    return config;
  });
}

module.exports = withAndroidBackupRulesManifestMerge;
