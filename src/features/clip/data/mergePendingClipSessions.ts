import { clipRepository } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { isAbortError } from '@/src/core/http/isAbortError';
import {
  deleteStoredClipGuestSession,
  getStoredClipGuestSessions,
} from 'recap-clip-keychain';

export type ClipMergeResult = {
  mergedEventIds: number[];
  mergedSessionCount: number;
};

/**
 * Merges every App Clip guest JWT found in the shared keychain into the signed-in account.
 * Best-effort: unknown clip sessions (404) are cleared locally; other failures are kept for retry.
 */
export async function mergePendingClipSessions(signal?: AbortSignal): Promise<ClipMergeResult> {
  const sessions = await getStoredClipGuestSessions();
  const pending = sessions.filter((session) => session.token.trim());
  if (pending.length === 0) {
    return { mergedEventIds: [], mergedSessionCount: 0 };
  }

  const mergedEventIds: number[] = [];

  for (const session of pending) {
    if (signal?.aborted) {
      break;
    }
    try {
      const res = await clipRepository.mergeClipSession(session.token, { signal });
      if (!res.status) {
        continue;
      }
      mergedEventIds.push(...(res.data?.merged_events ?? []));
      await deleteStoredClipGuestSession(session.eventId);
    } catch (error) {
      if (isAbortError(error)) {
        break;
      }
      // 401 is often an expired *user* JWT. Deleting would drop the clip session and
      // make merge impossible after the user is already signed in (or signs in again).
      if (isApiRequestError(error) && error.statusCode === 404) {
        await deleteStoredClipGuestSession(session.eventId);
        continue;
      }
      if (__DEV__) {
        console.warn('[Recap] clip merge failed for event', session.eventId, error);
      }
    }
  }

  return {
    mergedEventIds,
    mergedSessionCount: pending.length,
  };
}
