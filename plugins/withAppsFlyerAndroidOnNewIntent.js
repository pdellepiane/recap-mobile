const { withMainActivity } = require('@expo/config-plugins');

const IMPORT_INTENT = 'import android.content.Intent';
const ON_NEW_INTENT_SIGNATURE = 'override fun onNewIntent(intent: Intent)';
const LEGACY_ON_NEW_INTENT_SIGNATURE = 'override fun onNewIntent(intent: Intent?)';

/**
 * AppsFlyer UDL requires MainActivity.onNewIntent + setIntent for Android deep links
 * when the app is already running in the background.
 * @see https://dev.appsflyer.com/hc/docs/rn_deeplinkintegrate#android-deeplink-setup
 */
function withAppsFlyerAndroidOnNewIntent(config) {
  return withMainActivity(config, (config) => {
    let contents = config.modResults.contents;

    if (!contents.includes(IMPORT_INTENT)) {
      contents = contents.replace(
        'import android.os.Bundle',
        `import android.os.Bundle\n${IMPORT_INTENT}`,
      );
    }

    if (contents.includes(LEGACY_ON_NEW_INTENT_SIGNATURE)) {
      contents = contents.replace(LEGACY_ON_NEW_INTENT_SIGNATURE, ON_NEW_INTENT_SIGNATURE);
    }

    if (!contents.includes(ON_NEW_INTENT_SIGNATURE)) {
      contents = contents.replace(
        'class MainActivity : ReactActivity() {',
        `class MainActivity : ReactActivity() {
  ${ON_NEW_INTENT_SIGNATURE} {
    super.onNewIntent(intent)
    setIntent(intent)
  }
`,
      );
    }

    config.modResults.contents = contents;
    return config;
  });
}

module.exports = withAppsFlyerAndroidOnNewIntent;
