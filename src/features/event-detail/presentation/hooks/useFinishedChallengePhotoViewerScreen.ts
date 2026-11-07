import { getCachedEventAlbumPhoto, setCachedEventAlbumPhoto } from '../../data/eventAlbumPhotoCache';
import { getEventChallenges } from '../../data/eventChallenges';
import {
  patchFinishedPhotoLike,
  photoResultForChallenge,
} from '../../data/finishedChallengeResults';
import { useFinishedChallengeSnapshot } from './useFinishedChallengeSnapshot';
import { eventRepository } from '@/src/core/di/container';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCallback, useEffect, useMemo, useState } from 'react';

type Params = {
  eventId: string;
  challengeId: string;
  mediaId: string;
};

export function useFinishedChallengePhotoViewerScreen({ eventId, challengeId, mediaId }: Params) {
  const { goBack } = useCoordinator();
  const { snapshot, loading } = useFinishedChallengeSnapshot(eventId);
  const [liking, setLiking] = useState(false);
  const fallbackQuestion = useMemo(() => {
    const challenge = getEventChallenges(eventId).find((item) => item.id === challengeId);
    return challenge?.question?.trim() || challenge?.title?.trim() || '';
  }, [challengeId, eventId]);
  const result = useMemo(
    () => photoResultForChallenge(snapshot, challengeId, fallbackQuestion),
    [challengeId, fallbackQuestion, snapshot],
  );
  useEffect(() => {
    const cached = getCachedEventAlbumPhoto(eventId, mediaId);
    const item = result?.photos.find((entry) => entry.id === mediaId);
    if (!cached?.likedByMe || !item || item.likedByMe) {
      return;
    }
    patchFinishedPhotoLike(eventId, mediaId, true, Math.max(item.likes, cached.likes));
  }, [eventId, mediaId, result]);

  const photo = useMemo(() => {
    const item = result?.photos.find((entry) => entry.id === mediaId) ?? null;
    if (!item) {
      return null;
    }
    const cached = getCachedEventAlbumPhoto(eventId, mediaId);
    if (cached?.likedByMe === true && !item.likedByMe) {
      return { ...item, likedByMe: true, likes: Math.max(item.likes, cached.likes) };
    }
    return item;
  }, [eventId, mediaId, result]);

  const onToggleLike = useCallback(() => {
    if (!photo || liking) {
      return;
    }
    setLiking(true);
    void (async () => {
      try {
        const next = await eventRepository.postEventMediaLike(eventId, photo.id);
        if (!next) {
          return;
        }
        patchFinishedPhotoLike(eventId, photo.id, next.liked, next.likes_count);
        const cached = getCachedEventAlbumPhoto(eventId, photo.id);
        if (cached) {
          setCachedEventAlbumPhoto(eventId, {
            ...cached,
            likedByMe: next.liked,
            likes: next.likes_count,
          });
        }
      } finally {
        setLiking(false);
      }
    })();
  }, [eventId, liking, photo]);

  return { loading: loading && !photo, result, photo, onClose: goBack, onToggleLike };
}
