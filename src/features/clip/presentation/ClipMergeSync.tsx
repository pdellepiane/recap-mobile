import { getAuthAccessToken } from '@/src/core/http/authSession';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { mergePendingClipSessions } from '@/src/features/clip/data/mergePendingClipSessions';
import { refreshAfterClipMerge } from '@/src/features/clip/data/refreshAfterClipMerge';
import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

/**
 * Full Recap app only. Merges App Clip guest sessions when the user is authenticated:
 * on launch, and again when the app returns to the foreground.
 * Unauthenticated users merge after login (`loginWithCode`).
 */
export function ClipMergeSync() {
  const { isReady, session } = useAuth();
  const userId = session?.user.id;
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!isReady || !userId) {
      return undefined;
    }

    const run = async (why: 'launch' | 'open') => {
      if (inFlightRef.current || !getAuthAccessToken()?.trim()) {
        return;
      }
      inFlightRef.current = true;
      try {
        const result = await mergePendingClipSessions(why);
        if (result.mergedEventIds.length > 0) {
          refreshAfterClipMerge(result.mergedEventIds);
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    void run('launch');

    const onChange = (state: AppStateStatus) => {
      if (state === 'active') {
        void run('open');
      }
    };
    const subscription = AppState.addEventListener('change', onChange);
    return () => {
      subscription.remove();
    };
  }, [isReady, userId]);

  return null;
}
