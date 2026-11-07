import { getCachedEventAlbumPhoto, setCachedEventAlbumPhoto } from '../../data/eventAlbumPhotoCache';
import {
  getFinishedChallengeSnapshot,
  patchFinishedPhotoLike,
  subscribeFinishedChallengeSnapshot,
  type FinishedChallengeSnapshot,
} from '../../data/finishedChallengeResults';
import { eventRepository } from '@/src/core/di/container';
import { isAbortError } from '@/src/core/http/isAbortError';
import { useEffect, useState } from 'react';

/** Recap leaves `liked_by_me` null. Album cache or GET /media/:id has the real flag. */
async function hydrateFinishedPhotoLikes(
  eventId: string,
  snapshot: FinishedChallengeSnapshot,
  signal: AbortSignal,
): Promise<void> {
  const missing = new Set<string>();
  for (const challenge of snapshot.photos) {
    for (const photo of challenge.photos) {
      if (!getCachedEventAlbumPhoto(eventId, photo.id)) {
        missing.add(photo.id);
      }
    }
  }
  if (missing.size === 0) {
    return;
  }
  await Promise.all(
    [...missing].map(async (mediaId) => {
      const item = await eventRepository.fetchEventMediaItem(eventId, mediaId, { signal });
      if (!item || signal.aborted) {
        return;
      }
      setCachedEventAlbumPhoto(eventId, item);
      patchFinishedPhotoLike(eventId, mediaId, item.likedByMe === true, item.likes);
    }),
  );
}

export function useFinishedChallengeSnapshot(eventId: string) {
  const [snapshot, setSnapshot] = useState<FinishedChallengeSnapshot | null>(() =>
    getFinishedChallengeSnapshot(eventId),
  );
  const [loading, setLoading] = useState(() => getFinishedChallengeSnapshot(eventId) == null);

  useEffect(() => {
    const cached = getFinishedChallengeSnapshot(eventId);
    setSnapshot(cached);
    setLoading(cached == null);
    const controller = new AbortController();
    let cancelled = false;

    void (async () => {
      try {
        const next = await eventRepository.fetchFinishedChallengeSnapshot(eventId, {
          signal: controller.signal,
        });
        if (cancelled) {
          return;
        }
        const snapshot = getFinishedChallengeSnapshot(eventId) ?? next;
        setSnapshot(snapshot);
        if (snapshot) {
          await hydrateFinishedPhotoLikes(eventId, snapshot, controller.signal);
        }
      } catch (error) {
        if (!cancelled && !isAbortError(error)) {
          setSnapshot(getFinishedChallengeSnapshot(eventId));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [eventId]);

  useEffect(() => {
    return subscribeFinishedChallengeSnapshot(() => {
      setSnapshot(getFinishedChallengeSnapshot(eventId));
    });
  }, [eventId]);

  return { snapshot, loading };
}
