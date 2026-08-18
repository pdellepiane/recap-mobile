import type { User } from '@/src/domain/entities/User';
import { Mixpanel } from 'mixpanel-react-native';

const projectToken = process.env.EXPO_PUBLIC_MIXPANEL_TOKEN;

if (!__DEV__ && !projectToken) {
  throw new Error('Mixpanel project token is not set');
}

/**
 * Data-residency server URL. If the Mixpanel project is hosted in the EU/IN region,
 * events silently never appear in the dashboard unless the ingestion host matches.
 * Set `EXPO_PUBLIC_MIXPANEL_SERVER_URL` (e.g. `https://api-eu.mixpanel.com`) when needed.
 * Defaults to the US ingestion endpoint.
 */
const serverURL = process.env.EXPO_PUBLIC_MIXPANEL_SERVER_URL?.trim() || 'https://api.mixpanel.com';

const trackAutomaticEvents = false;
let initialized = false;
/** Never send to Mixpanel from local/dev builds — use `devEventLog` instead. */
let enabled = !__DEV__ && Boolean(projectToken?.trim());

const mixpanel = new Mixpanel(projectToken ?? 'dev-disabled', trackAutomaticEvents);

export const init = async (appUserID?: string) => {
  if (initialized || !enabled) {
    return;
  }
  mixpanel.setLoggingEnabled(false);
  mixpanel.setFlushOnBackground(true);
  await mixpanel.init(undefined, undefined, serverURL);
  initialized = true;
  if (appUserID) {
    mixpanel.identify(appUserID);
  }
};

export const trackEvent = (eventName: string, properties?: Record<string, unknown>) => {
  if (!initialized || !enabled) {
    return;
  }
  mixpanel.track(eventName, properties);
};

export const flush = () => {
  if (!initialized || !enabled) {
    return;
  }
  mixpanel.flush();
};

export const mpIdentify = (userId: string) => {
  if (!initialized || !enabled) {
    return;
  }
  mixpanel.identify(userId);
};

export const setUserProperties = (properties: User) => {
  if (!initialized || !enabled) {
    return;
  }
  const payload: Record<string, unknown> = {
    ...properties,
    $email: properties.email,
    last_login: new Date().toISOString(),
  };
  if (properties.name.trim().length > 0) {
    payload.$first_name = properties.name;
    payload.$name = properties.name;
  }
  mixpanel.getPeople().set(payload);
};

export const reset = () => {
  if (!enabled) {
    return;
  }
  mixpanel.reset();
};

export const getDistinctId = async (): Promise<string | null> => {
  if (!initialized || !enabled) {
    return null;
  }
  try {
    return await mixpanel.getDistinctId();
  } catch {
    return null;
  }
};

export const isAnalyticsEnabled = () => enabled;

export const disableAnalytics = () => {
  enabled = false;
};
