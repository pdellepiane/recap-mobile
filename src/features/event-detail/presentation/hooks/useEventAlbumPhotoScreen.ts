import { isAlbumVideo, type AlbumPhoto } from '../../data/eventAlbum';
import { canDeleteEventAlbumPhoto } from '../../data/eventAlbumPhotoAccess';
import {
  getCachedEventAlbumPhoto,
  removeCachedEventAlbumPhoto,
  setCachedEventAlbumPhoto,
} from '../../data/eventAlbumPhotoCache';
import { getEventOrganizerStatus } from '../../data/eventOrganizer';
import { useEventDetailRoute } from '../context/EventDetailRouteContext';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { isAbortError } from '@/src/core/http/isAbortError';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import type { FetchEventMediaResult } from '@/src/features/events/data/repositories/EventRepository';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import {
  appendRemoteImageEpoch,
  showShortUserMessage,
  showSuccessToast,
  useRemoteImageCacheEpoch,
} from '@/src/ui';
import { useMutation, useQuery, useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { cacheDirectory, downloadAsync } from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import { useCallback, useMemo, useRef, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Gesture as NativeGesture } from 'react-native-gesture-handler';
import { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

type Params = {
  eventId: string;
  mediaId: string;
};

function albumPhotoQueryKey(eventId: string, mediaId: string) {
  return ['event', eventId, 'albumPhoto', mediaId] as const;
}

function eventAlbumQueryKey(eventId: string) {
  return ['event', eventId, 'album'] as const;
}

function applyAlbumPhotoLike(
  photo: AlbumPhoto | null | undefined,
  eventId: string,
  updated: { liked: boolean; likes_count: number },
): AlbumPhoto | null | undefined {
  if (!photo) {
    return photo;
  }
  const next = { ...photo, likes: updated.likes_count, likedByMe: updated.liked };
  setCachedEventAlbumPhoto(eventId, next);
  return next;
}

export function useEventAlbumPhotoScreen({ eventId, mediaId }: Params) {
  const { t } = useTranslation();
  const { goBack } = useCoordinator();
  const { session } = useAuth();
  const { event } = useEventDetailRoute();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const queryClient = useQueryClient();
  const deletingRef = useRef(false);
  const [isRemoveConfirmOpen, setIsRemoveConfirmOpen] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const photoQueryKey = albumPhotoQueryKey(eventId, mediaId);
  const photoQuery = useQuery({
    queryKey: photoQueryKey,
    queryFn: async ({ signal }) => {
      const loaded = await eventRepository.fetchEventMediaById(eventId, mediaId, { signal });
      if (loaded) {
        setCachedEventAlbumPhoto(eventId, loaded);
        return loaded;
      }
      return getCachedEventAlbumPhoto(eventId, mediaId);
    },
    initialData: () => getCachedEventAlbumPhoto(eventId, mediaId),
  });
  const photo = photoQuery.data ?? null;
  const isOrganizer = getEventOrganizerStatus(event, session?.user.id) === 'organizer';
  const likeMutation = useMutation({
    mutationFn: (photoId: string) => eventRepository.postEventMediaLike(eventId, photoId),
    onSuccess: (updated, photoId) => {
      if (!updated) {
        showShortUserMessage(t('eventDetail.albumLikeError'));
        return;
      }
      queryClient.setQueryData<AlbumPhoto | null | undefined>(photoQueryKey, (current) =>
        applyAlbumPhotoLike(current, eventId, updated),
      );
      queryClient.setQueryData<InfiniteData<FetchEventMediaResult, number>>(
        eventAlbumQueryKey(eventId),
        (data) => {
          if (!data) {
            return data;
          }
          return {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.map((item) =>
                item.id === photoId
                  ? {
                      ...item,
                      likes: updated.likes_count,
                      likedByMe: updated.liked,
                    }
                  : item,
              ),
            })),
          };
        },
      );
    },
  });
  const { mutate: likePhoto } = likeMutation;

  const onLikePress = useCallback(() => {
    if (!photo || photo.id.startsWith('local-')) {
      return;
    }
    void analytics.trackEvent(analytics.events.tap_photo_like, {
      what: 'photo_like_toggled',
      why: 'user_engagement',
    });
    likePhoto(photo.id);
  }, [likePhoto, photo]);

  const removePhotoFromAlbumQueries = useCallback(
    (photoId: string) => {
      removeCachedEventAlbumPhoto(eventId, photoId);
      queryClient.setQueryData<AlbumPhoto | null | undefined>(photoQueryKey, null);
      queryClient.setQueryData<InfiniteData<FetchEventMediaResult, number>>(
        eventAlbumQueryKey(eventId),
        (data) => {
          if (!data) {
            return data;
          }
          return {
            ...data,
            pages: data.pages.map((page) => ({
              ...page,
              items: page.items.filter((item) => item.id !== photoId),
            })),
          };
        },
      );
      void queryClient.invalidateQueries({ queryKey: ['event', eventId, 'recap'] });
    },
    [eventId, photoQueryKey, queryClient],
  );

  const onRemovePress = useCallback(() => {
    if (!canDeleteEventAlbumPhoto(photo, isOrganizer) || deletingRef.current) {
      return;
    }
    setIsRemoveConfirmOpen(true);
  }, [isOrganizer, photo]);

  const closeRemoveConfirm = useCallback(() => {
    if (deletingRef.current) {
      return;
    }
    setIsRemoveConfirmOpen(false);
  }, []);

  const confirmRemovePhoto = useCallback(() => {
    if (!canDeleteEventAlbumPhoto(photo, isOrganizer) || deletingRef.current) {
      return;
    }
    deletingRef.current = true;
    setIsRemoving(true);
    void analytics.trackEvent(analytics.events.tap_delete, {
      what: 'album_photo_deleted',
      why: 'user_request',
    });
    void (async () => {
      try {
        const ok = await eventRepository.deleteEventMedia(eventId, photo.id);
        if (!ok) {
          showShortUserMessage(t('eventDetail.albumPhotoDeleteError'));
          return;
        }
        setIsRemoveConfirmOpen(false);
        removePhotoFromAlbumQueries(photo.id);
        showSuccessToast(t('eventDetail.albumPhotoDeleteSuccess'));
        goBack();
      } catch (error) {
        if (!isAbortError(error)) {
          showShortUserMessage(t('eventDetail.albumPhotoDeleteError'));
        }
      } finally {
        deletingRef.current = false;
        setIsRemoving(false);
      }
    })();
  }, [eventId, goBack, isOrganizer, photo, removePhotoFromAlbumQueries, t]);

  const onDownloadPress = useCallback(async () => {
    if (!photo?.uri || !cacheDirectory) {
      showShortUserMessage(t('eventDetail.albumPhotoDownloadError'));
      void analytics.trackEvent(analytics.events.tap_photo_download, {
        what: 'download_failed',
        why: 'missing_uri_or_cache_directory',
      });
      return;
    }

    void analytics.trackEvent(analytics.events.tap_photo_download, {
      what: 'download_started',
      why: 'user_request',
    });

    const video = isAlbumVideo(photo);
    showShortUserMessage(
      t(video ? 'eventDetail.albumVideoDownloading' : 'eventDetail.albumPhotoDownloading'),
    );
    try {
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted) {
        showShortUserMessage(t('eventDetail.albumPhotoMediaPermissionDenied'));
        void analytics.trackEvent(analytics.events.tap_allow_permission, {
          what: 'media_library_permission_denied',
          why: 'user_declined',
        });
        return;
      }

      const lastSegment = photo.uri.split('?')[0].split('/').pop() ?? '';
      const extension =
        (lastSegment.includes('.') ? lastSegment.split('.').pop() : '') || (video ? 'mp4' : 'jpg');
      const fileUri = `${cacheDirectory}event-album-${video ? 'video' : 'photo'}-${photo.id}-${Date.now()}.${extension}`;
      const download = await downloadAsync(photo.uri, fileUri);
      await MediaLibrary.saveToLibraryAsync(download.uri);
      showShortUserMessage(
        t(
          video ? 'eventDetail.albumVideoDownloadSuccess' : 'eventDetail.albumPhotoDownloadSuccess',
        ),
      );
      void analytics.trackEvent(analytics.events.tap_photo_download, {
        what: 'download_successful',
        why: 'saved_to_library',
      });
    } catch {
      showShortUserMessage(t('eventDetail.albumPhotoDownloadError'));
      void analytics.trackEvent(analytics.events.tap_photo_download, {
        what: 'download_failed',
        why: 'download_or_save_error',
      });
    }
  }, [photo, t]);

  const zoom = useSharedValue(1);
  const pinchStartZoom = useSharedValue(1);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const panStartX = useSharedValue(0);
  const panStartY = useSharedValue(0);
  const viewportWidth = useSharedValue(0);
  const viewportHeight = useSharedValue(0);
  const viewportX = useSharedValue(0);
  const viewportY = useSharedValue(0);
  const pinchStartTranslateX = useSharedValue(0);
  const pinchStartTranslateY = useSharedValue(0);
  const imageZoomStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { scale: zoom.value },
    ],
  }));
  const pinchGesture = useMemo(
    () =>
      NativeGesture.Pinch()
        .onBegin(() => {
          pinchStartZoom.value = zoom.value;
          pinchStartTranslateX.value = translateX.value;
          pinchStartTranslateY.value = translateY.value;
        })
        .onUpdate((event) => {
          const nextZoom = Math.min(4, Math.max(0.5, pinchStartZoom.value * event.scale));
          zoom.value = nextZoom;

          const scale = nextZoom / pinchStartZoom.value;
          const centerX = viewportWidth.value / 2;
          const centerY = viewportHeight.value / 2;

          const offsetX = event.focalX - centerX;
          const offsetY = event.focalY - centerY;

          translateX.value = pinchStartTranslateX.value + offsetX * (1 - 1 / scale);
          translateY.value = pinchStartTranslateY.value + offsetY * (1 - 1 / scale);
        })
        .onEnd(() => {
          if (zoom.value < 1.05) {
            zoom.value = withSpring(1);
            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
          } else {
            const horizontalLimit = (viewportWidth.value * (zoom.value - 1)) / 2;
            const verticalLimit = (viewportHeight.value * (zoom.value - 1)) / 2;
            translateX.value = withSpring(
              Math.min(horizontalLimit, Math.max(-horizontalLimit, translateX.value)),
            );
            translateY.value = withSpring(
              Math.min(verticalLimit, Math.max(-verticalLimit, translateY.value)),
            );
          }
        }),
    [
      pinchStartZoom,
      pinchStartTranslateX,
      pinchStartTranslateY,
      translateX,
      translateY,
      viewportHeight,
      viewportWidth,
      zoom,
    ],
  );
  const panGesture = useMemo(
    () =>
      NativeGesture.Pan()
        .maxPointers(1)
        .onBegin(() => {
          panStartX.value = translateX.value;
          panStartY.value = translateY.value;
        })
        .onUpdate((event) => {
          if (zoom.value <= 1) {
            return;
          }
          const horizontalLimit = (viewportWidth.value * (zoom.value - 1)) / 2;
          const verticalLimit = (viewportHeight.value * (zoom.value - 1)) / 2;
          translateX.value = Math.min(
            horizontalLimit,
            Math.max(-horizontalLimit, panStartX.value + event.translationX),
          );
          translateY.value = Math.min(
            verticalLimit,
            Math.max(-verticalLimit, panStartY.value + event.translationY),
          );
        })
        .onEnd(() => {
          if (zoom.value <= 1) {
            translateX.value = withSpring(0);
            translateY.value = withSpring(0);
          }
        }),
    [panStartX, panStartY, translateX, translateY, viewportHeight, viewportWidth, zoom],
  );
  const doubleTapGesture = useMemo(
    () =>
      NativeGesture.Tap()
        .numberOfTaps(2)
        .onEnd(() => {
          zoom.value = withSpring(1);
          translateX.value = withSpring(0);
          translateY.value = withSpring(0);
        }),
    [zoom, translateX, translateY],
  );
  const imageGesture = useMemo(
    () => NativeGesture.Simultaneous(pinchGesture, panGesture, doubleTapGesture),
    [panGesture, pinchGesture, doubleTapGesture],
  );
  const onImageLayout = useCallback(
    (event: LayoutChangeEvent) => {
      viewportWidth.value = event.nativeEvent.layout.width;
      viewportHeight.value = event.nativeEvent.layout.height;
      viewportX.value = event.nativeEvent.layout.x;
      viewportY.value = event.nativeEvent.layout.y;
    },
    [viewportHeight, viewportWidth, viewportX, viewportY],
  );
  const photoUri = useMemo(
    () => (photo ? appendRemoteImageEpoch(photo.uri, mediaCacheEpoch) : null),
    [mediaCacheEpoch, photo],
  );
  const authorAvatarUri = useMemo(
    () =>
      photo?.authorAvatarUrl
        ? appendRemoteImageEpoch(photo.authorAvatarUrl, mediaCacheEpoch)
        : null,
    [mediaCacheEpoch, photo?.authorAvatarUrl],
  );

  const canRemove = canDeleteEventAlbumPhoto(photo, isOrganizer);
  const isVideo = isAlbumVideo(photo);
  const videoPosterUri = useMemo(
    () =>
      photo?.thumbnailUri ? appendRemoteImageEpoch(photo.thumbnailUri, mediaCacheEpoch) : undefined,
    [mediaCacheEpoch, photo?.thumbnailUri],
  );

  return {
    photo,
    isLoading: photoQuery.isPending && !photo,
    goBack,
    onLikePress,
    onDownloadPress,
    onRemovePress,
    closeRemoveConfirm,
    confirmRemovePhoto,
    isRemoveConfirmOpen,
    isRemoving,
    t,
    photoUri,
    authorAvatarUri,
    liked: photo?.likedByMe === true,
    canLike: photo ? !photo.id.startsWith('local-') : false,
    canRemove,
    isVideo,
    /** Video file URL (no cache-buster: query params can break range requests on S3 signed URLs). */
    videoUri: isVideo ? (photo?.uri ?? null) : null,
    videoPosterUri,
    imageZoomStyle,
    imageGesture,
    onImageLayout,
  };
}
