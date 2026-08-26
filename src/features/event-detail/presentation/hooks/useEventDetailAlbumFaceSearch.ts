import type { AlbumPhoto } from '../../data/eventAlbum';
import { cacheEventAlbumPhotos } from '../../data/eventAlbumPhotoCache';
import { eventRepository } from '@/src/core/di/container';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showShortUserMessage } from '@/src/ui';
import type { TFunction } from 'i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';

type Params = {
  eventId: string;
  avatarUrl: string | undefined;
  t: TFunction;
};

/**
 * Album face search: upload prompt when no avatar, progress + API search when avatar exists.
 * Mount from {@link EventDetailAlbumTab} only (lazy — album tab).
 */
export function useEventDetailAlbumFaceSearch({ eventId, avatarUrl, t }: Params) {
  const { goToProfileTab } = useCoordinator();
  const [isUploadSheetOpen, setIsUploadSheetOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [faceSearchPhotos, setFaceSearchPhotos] = useState<AlbumPhoto[] | null>(null);

  const hasAvatar = Boolean(avatarUrl?.trim());
  const isFaceSearchActive = faceSearchPhotos !== null;

  useEffect(() => {
    setFaceSearchPhotos(null);
    setIsUploadSheetOpen(false);
    setIsSearching(false);
  }, [eventId]);

  const runFaceSearch = useCallback(async () => {
    const selfieUri = avatarUrl?.trim();
    if (!eventId || !selfieUri) {
      return;
    }
    setIsSearching(true);
    try {
      const results = await eventRepository.searchEventMediaBySelfie(eventId, selfieUri);
      if (results.length === 0) {
        showShortUserMessage(t('eventDetail.albumFaceSearchEmpty'));
        return;
      }
      cacheEventAlbumPhotos(eventId, results);
      setFaceSearchPhotos(results);
    } catch {
      showShortUserMessage(t('eventDetail.albumFaceSearchError'));
    } finally {
      setIsSearching(false);
    }
  }, [avatarUrl, eventId, t]);

  const onFaceSearchFabPress = useCallback(() => {
    if (!hasAvatar) {
      setIsUploadSheetOpen(true);
      return;
    }
    void runFaceSearch();
  }, [hasAvatar, runFaceSearch]);

  const onUploadSheetClose = useCallback(() => {
    setIsUploadSheetOpen(false);
  }, []);

  const onGoToProfile = useCallback(() => {
    setIsUploadSheetOpen(false);
    goToProfileTab();
  }, [goToProfileTab]);

  const onClearFaceSearch = useCallback(() => {
    setFaceSearchPhotos(null);
  }, []);

  const onFaceSearchPhotoLike = useCallback(
    (photoId: string) => {
      if (!eventId || photoId.startsWith('local-') || !isFaceSearchActive) {
        return;
      }
      void (async () => {
        const updated = await eventRepository.postEventMediaLike(eventId, photoId);
        if (!updated) {
          showShortUserMessage(t('eventDetail.albumLikeError'));
          return;
        }
        setFaceSearchPhotos(
          (current) =>
            current?.map((photo) =>
              photo.id === photoId
                ? { ...photo, likes: updated.likes_count, likedByMe: updated.liked }
                : photo,
            ) ?? null,
        );
      })();
    },
    [eventId, isFaceSearchActive, t],
  );

  const displayPhotos = useMemo(
    () => (isFaceSearchActive ? (faceSearchPhotos ?? []) : null),
    [faceSearchPhotos, isFaceSearchActive],
  );

  return {
    isUploadSheetOpen,
    isSearching,
    isFaceSearchActive,
    displayPhotos,
    onFaceSearchFabPress,
    onUploadSheetClose,
    onGoToProfile,
    onClearFaceSearch,
    onFaceSearchPhotoLike,
  };
}
