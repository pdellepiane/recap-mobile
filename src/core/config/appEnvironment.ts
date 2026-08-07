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
