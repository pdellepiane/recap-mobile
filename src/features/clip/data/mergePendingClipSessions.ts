import { clipRepository } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { isAbortError } from '@/src/core/http/isAbortError';
import { deleteStoredClipGuestSession, getStoredClipGuestSessions } from 'recap-clip-keychain';

export type ClipMergeTrigger = 'launch' | 'open' | 'login';

export type ClipMergeResult = {
  mergedEventIds: number[];
  mergedSessionCount: number;
};

function logClipMerge(message: string, extra?: Record<string, unknown>): void {
  if (extra) {
    console.log(`[Recap] clip merge ${message}`, extra);
    return;
  }
  console.log(`[Recap] clip merge ${message}`);
}

/**
 * Full Recap app only: POST /api/clip/merge for each App Clip guest JWT in the App Group.
 * The App Clip never calls this. Unknown sessions (404) are cleared; other failures retry later.
 */
export async function mergePendingClipSessions(
  why: ClipMergeTrigger,
  signal?: AbortSignal,
): Promise<ClipMergeResult> {
  const sessions = await getStoredClipGuestSessions();
  const pending = sessions.filter((session) => session.token.trim());
  if (pending.length === 0) {
    logClipMerge('skipped', { why, reason: 'no-clip-guest-sessions' });
    return { mergedEventIds: [], mergedSessionCount: 0 };
  }

  logClipMerge('starting', {
    why,
    pendingCount: pending.length,
    eventIds: pending.map((session) => session.eventId),
  });

  const mergedEventIds: number[] = [];

  for (const session of pending) {
    if (signal?.aborted) {
      break;
    }
    try {
      logClipMerge('request', {
        why,
        path: 'POST /api/clip/merge',
        eventId: session.eventId,
      });
      const res = await clipRepository.mergeClipSession(session.token, { signal });
      logClipMerge('response', {
        why,
        eventId: session.eventId,
        ok: res.status,
        mergedEvents: res.data?.merged_events ?? [],
      });
      if (!res.status) {
        continue;
      }
      const eventId = Number(session.eventId);
      if (Number.isFinite(eventId)) {
        mergedEventIds.push(eventId);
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
        logClipMerge('response', { why, eventId: session.eventId, ok: false, statusCode: 404 });
        await deleteStoredClipGuestSession(session.eventId);
        continue;
      }
      logClipMerge('failed', {
        why,
        eventId: session.eventId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return {
    mergedEventIds: [...new Set(mergedEventIds)],
    mergedSessionCount: pending.length,
  };
}
