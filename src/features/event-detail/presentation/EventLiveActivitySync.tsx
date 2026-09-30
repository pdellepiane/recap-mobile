import { endExpiredRecapLiveActivities } from 'recap-live-activity';
import { useEffect } from 'react';
import { AppState, Platform, type AppStateStatus } from 'react-native';

/**
 * On launch and every foreground, dismiss Recap Live Activities whose live window
 * (`datetime` + 24h) already ended — including after leaving event detail or a cold start.
 */
export function EventLiveActivitySync() {
  useEffect(() => {
    if (Platform.OS !== 'ios') {
      return undefined;
    }

    void endExpiredRecapLiveActivities();

    const onChange = (state: AppStateStatus) => {
      if (state === 'active') {
        void endExpiredRecapLiveActivities();
      }
    };
    const subscription = AppState.addEventListener('change', onChange);
    return () => {
      subscription.remove();
    };
  }, []);

  return null;
}
