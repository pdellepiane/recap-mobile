type ApiTarget = 'dev' | 'production';

const rawApiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL?.trim();
const rawApiTarget = process.env.EXPO_PUBLIC_API_TARGET?.trim().toLowerCase();

function resolveApiBaseUrl(): string {
  if (!rawApiBaseUrl) {
    throw new Error(
      'EXPO_PUBLIC_API_BASE_URL is required. Set it in the selected EAS environment before building.',
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(rawApiBaseUrl);
  } catch {
    throw new Error('EXPO_PUBLIC_API_BASE_URL must be a valid absolute URL.');
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new Error('EXPO_PUBLIC_API_BASE_URL must use http or https.');
  }

  return rawApiBaseUrl.replace(/\/+$/, '');
}

function resolveApiTarget(): ApiTarget {
  if (rawApiTarget === 'dev' || rawApiTarget === 'production') {
    return rawApiTarget;
  }

  if (__DEV__ && !rawApiTarget) {
    return 'dev';
  }

  throw new Error(
    'EXPO_PUBLIC_API_TARGET must be "dev" or "production" in a release build. ' +
      'This prevents publishing a build connected to the wrong backend.',
  );
}

export const apiBaseUrl = resolveApiBaseUrl();
export const apiTarget = resolveApiTarget();
export const apiTargetSuffix: 'D' | 'P' = apiTarget === 'production' ? 'P' : 'D';

/**
 * When `EXPO_PUBLIC_USE_MOCK_LISTS` is `1`, home and event lists load
 * `src/features/events/data/mocks/mockLists.json` instead of the API.
 * Restart the dev server after changing it.
 */
export const useMockLists = ['1', 'true', 'yes'].includes(
  process.env.EXPO_PUBLIC_USE_MOCK_LISTS?.trim().toLowerCase() ?? '',
);

/**
 * When `EXPO_PUBLIC_RECAP_DEV_FIXTURES` is `1`, recap uses local fixture
 * gallery / top photos / challenges / ranking instead of the API payload.
 * Default off (`0`). Restart Metro after changing.
 */
export const useRecapDevFixtures = ['1', 'true', 'yes'].includes(
  process.env.EXPO_PUBLIC_RECAP_DEV_FIXTURES?.trim().toLowerCase() ?? '',
);

/**
 * When `EXPO_PUBLIC_ALBUM_PEOPLE_FIXTURES` is `1`, album people (list, photos,
 * rename, hide, merge) use local fixtures instead of the API. Default off.
 * Restart Metro after changing.
 */
export const useAlbumPeopleFixtures = ['1', 'true', 'yes'].includes(
  process.env.EXPO_PUBLIC_ALBUM_PEOPLE_FIXTURES?.trim().toLowerCase() ?? '',
);

/**
 * Trims an env value. Always pass `process.env.EXPO_PUBLIC_X` written out in full:
 * Expo only inlines static `process.env.EXPO_PUBLIC_*` reads into the bundle, so a
 * dynamic `process.env[name]` is `undefined` in release builds (TestFlight / store).
 */
function optionalEnv(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

/** RevenueCat public SDK keys — safe in the client bundle. Empty keeps IAP inert. */
export const revenueCatIosKey = optionalEnv(process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY);
export const revenueCatAndroidKey = optionalEnv(process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY);
/**
 * Test Store key (`test_…`). Only used when `EXPO_PUBLIC_REVENUECAT_USE_TEST_STORE=1`
 * in `__DEV__`. Otherwise use `appl_` / `goog_` against real App Store / Play.
 */
export const revenueCatTestKey = optionalEnv(process.env.EXPO_PUBLIC_REVENUECAT_TEST_KEY);
/** When `1` in `__DEV__`, configure RevenueCat with the Test Store key. */
export const revenueCatUseTestStore =
  __DEV__ &&
  !!revenueCatTestKey &&
  ['1', 'true', 'yes'].includes(
    process.env.EXPO_PUBLIC_REVENUECAT_USE_TEST_STORE?.trim().toLowerCase() ?? '',
  );
/** Offering that holds the one-time packages (e.g. `event_passes`). Empty uses Current. */
export const revenueCatOffering = optionalEnv(process.env.EXPO_PUBLIC_REVENUECAT_OFFERING);
/** Optional package id inside the offering. Empty picks the first one-time package. */
export const revenueCatPackage = optionalEnv(process.env.EXPO_PUBLIC_REVENUECAT_PACKAGE);

/** Sentry public DSN — safe in the client bundle. Empty keeps error reporting off (always off in __DEV__). */
export const sentryDsn = optionalEnv(process.env.EXPO_PUBLIC_SENTRY_DSN);
export const sentryEnvironment =
  optionalEnv(process.env.EXPO_PUBLIC_SENTRY_ENVIRONMENT) ?? (__DEV__ ? 'development' : 'production');
