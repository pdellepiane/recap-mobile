import { queryClient } from '@/src/core/query/queryClient';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { mergePendingClipSessions } from '@/src/features/clip/data/mergePendingClipSessions';
import { useEffect, useRef } from 'react';

const homeFeedQueryKey = ['homeFeed'] as const;

/**
 * After sign-in (or cold start with a persisted session), merges App Clip guest JWTs
 * from the shared keychain into the authenticated account.
 */
export function ClipMergeSync() {
  const { isReady, session } = useAuth();
  const mergeGenerationRef = useRef(0);

  useEffect(() => {
    if (!isReady || !session) {
      return undefined;
    }

    const generation = ++mergeGenerationRef.current;
    const controller = new AbortController();

    void (async () => {
      const result = await mergePendingClipSessions(controller.signal);
      if (generation !== mergeGenerationRef.current || controller.signal.aborted) {
        return;
      }
      if (result.mergedEventIds.length > 0) {
        void queryClient.invalidateQueries({ queryKey: homeFeedQueryKey });
      }
    })();

    return () => {
      controller.abort();
    };
  }, [isReady, session?.user.id]);

  return null;
}
