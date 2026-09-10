import { getAuthAccessToken } from '@/src/core/http/authSession';
import { queryClient } from '@/src/core/query/queryClient';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { mergePendingClipSessions } from '@/src/features/clip/data/mergePendingClipSessions';
import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';

const homeFeedQueryKey = ['homeFeed'] as const;

/**
 * After sign-in (or returning from the App Clip), merges App Clip guest JWTs
 * from the shared keychain into the authenticated account.
 *
 * Must also run on foreground: a user who is already signed in will not change
 * `session.user.id` when they come back from the Clip, so a mount-only merge never retries.
 */
export function ClipMergeSync() {
  const { isReady, session } = useAuth();
  const userId = session?.user.id;
  const inFlightRef = useRef(false);

  useEffect(() => {
    if (!isReady || !userId) {
      return undefined;
    }

    const run = async () => {
      if (inFlightRef.current || !getAuthAccessToken()?.trim()) {
        return;
      }
      inFlightRef.current = true;
      try {
        const result = await mergePendingClipSessions();
        if (result.mergedEventIds.length > 0) {
          void queryClient.invalidateQueries({ queryKey: homeFeedQueryKey });
        }
      } finally {
        inFlightRef.current = false;
      }
    };

    void run();

    const onChange = (state: AppStateStatus) => {
      if (state === 'active') {
        void run();
      }
    };
    const subscription = AppState.addEventListener('change', onChange);
    return () => {
      subscription.remove();
    };
  }, [isReady, userId]);

  return null;
}
