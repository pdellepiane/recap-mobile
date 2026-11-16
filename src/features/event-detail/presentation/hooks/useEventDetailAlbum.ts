import { EventDetailTab } from '../../../../navigation/eventDetailTabs';
import { isAlbumVideo, type AlbumPhoto } from '../../data/eventAlbum';
import { cacheEventAlbumPhotos, setCachedEventAlbumPhoto } from '../../data/eventAlbumPhotoCache';
import { reapplyFinishedPhotoLikes } from '../../data/finishedChallengeResults';
import {
  takeEventAlbumNeedsRefresh,
  takePendingEventAlbumPhoto,
} from '../../data/pendingEventAlbumPhoto';
import { eventRepository } from '@/src/core/di/container';
import { isAbortError } from '@/src/core/http/isAbortError';
import type { Event } from '@/src/domain/entities';
import type { FetchEventMediaResult } from '@/src/features/events/data/repositories/EventRepository';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showShortUserMessage, showSuccessToast } from '@/src/ui';
import { useFocusEffect } from '@react-navigation/native';
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import type { TFunction } from 'i18next';
import type { Dispatch, SetStateAction } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';

type Params = {
  eventId: string;
  event: Event | null | undefined;
  activeTab: EventDetailTab;
  authorName: string | undefined;
  t: TFunction;
  setActiveTab: Dispatch<SetStateAction<EventDetailTab>>;
  openAlbumPhotoId?: string;
  isOrganizer?: boolean;
};

function mergeAlbumPhotos(current: AlbumPhoto[], incoming: AlbumPhoto[]): AlbumPhoto[] {
  if (incoming.length === 0) {
    return current;
  }
  const seen = new Set(current.map((photo) => photo.id));
  const next = [...current];
  for (const photo of incoming) {
    if (!seen.has(photo.id)) {
      next.push(photo);
      seen.add(photo.id);
    }
  }
  return next;
}

function videoAwaitingPoster(photo: AlbumPhoto): boolean {
  if (!isAlbumVideo(photo) || photo.thumbnailUri) {
    return false;
  }
  const status = photo.processingStatus?.trim().toLowerCase();
  return status !== 'ready' && status !== 'failed' && status !== 'error';
}

/** Copies poster and processing fields from a fresh page onto photos already in the cache. */
function applyAlbumPhotoUpdates(
  data: InfiniteData<FetchEventMediaResult, unknown> | undefined,
  updates: AlbumPhoto[],
): InfiniteData<FetchEventMediaResult, unknown> | undefined {
  if (!data || updates.length === 0) {
    return data;
  }
  const byId = new Map(updates.map((photo) => [photo.id, photo]));
  let changed = false;
  const pages = data.pages.map((page) => ({
    ...page,
    items: page.items.map((photo) => {
      const next = byId.get(photo.id);
      if (!next) {
        return photo;
      }
      const thumbnailUri = next.thumbnailUri ?? photo.thumbnailUri;
      const processingStatus = next.processingStatus ?? photo.processingStatus;
      if (thumbnailUri === photo.thumbnailUri && processingStatus === photo.processingStatus) {
        return photo;
      }
      changed = true;
      return { ...photo, thumbnailUri, processingStatus };
    }),
  }));
  return changed ? { ...data, pages } : data;
}

function eventAlbumQueryKey(eventId: string) {
  return ['event', eventId, 'album'] as const;
}

function flattenAlbumPages(
  data: InfiniteData<FetchEventMediaResult, unknown> | undefined,
): AlbumPhoto[] {
  return (
    data?.pages.reduce<AlbumPhoto[]>(
      (current, page) => mergeAlbumPhotos(current, page.items),
      [],
    ) ?? []
  );
}

function applyAlbumPhotoLike(
  data: InfiniteData<FetchEventMediaResult, unknown> | undefined,
  eventId: string,
  photoId: string,
  updated: { liked: boolean; likes_count: number },
): InfiniteData<FetchEventMediaResult, unknown> | undefined {
  if (!data) {
    return data;
  }
  return {
    ...data,
    pages: data.pages.map((page) => ({
      ...page,
      items: page.items.map((photo) => {
        if (photo.id !== photoId) {
          return photo;
        }
        const next = { ...photo, likes: updated.likes_count, likedByMe: updated.liked };
        setCachedEventAlbumPhoto(eventId, next);
        return next;
      }),
    })),
  };
}

/**
 * Album tab: local pending photo injection, paginated fetch, infinite scroll, pull-refresh.
 */
export function useEventDetailAlbum({
  eventId,
  event,
  activeTab,
  authorName,
  t,
  setActiveTab,
  openAlbumPhotoId,
  isOrganizer = false,
}: Params) {
  const { goToEventAlbumPhotoModal } = useCoordinator();
  const queryClient = useQueryClient();
  const openedAlbumPhotoIdRef = useRef<string | null>(null);
  const [pendingPhoto, setPendingPhoto] = useState<AlbumPhoto | null>(null);
  const [pendingPhotoSyncStartedAt, setPendingPhotoSyncStartedAt] = useState(0);
  const albumQueryKey = useMemo(() => eventAlbumQueryKey(eventId), [eventId]);
  const albumQuery = useInfiniteQuery({
    queryKey: albumQueryKey,
    queryFn: async ({ pageParam, signal }) => {
      const page = await eventRepository.fetchEventMedia(eventId, { page: pageParam }, { signal });
      const cached = queryClient.getQueryData<InfiniteData<FetchEventMediaResult, unknown>>(albumQueryKey);
      const previous = new Map(
        cached?.pages.flatMap((entry) => entry.items).map((photo) => [photo.id, photo] as const) ?? [],
      );
      return {
        ...page,
        items: page.items.map((photo) => {
          const prior = previous.get(photo.id);
          if (!prior?.thumbnailUri || photo.thumbnailUri) {
            return photo;
          }
          return { ...photo, thumbnailUri: prior.thumbnailUri };
        }),
      };
    },
    initialPageParam: 1,
    enabled: activeTab === EventDetailTab.Album && Boolean(event?.id),
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.currentPage + 1 : undefined),
  });
  const {
    data,
    dataUpdatedAt,
    fetchNextPage,
    hasNextPage,
    isFetched,
    isFetching,
    isFetchingNextPage,
    isPending,
    refetch,
  } = albumQuery;
  const remoteAlbumPhotos = useMemo(() => flattenAlbumPages(data), [data]);
  const albumPhotos = useMemo(() => {
    if (!pendingPhoto) {
      return remoteAlbumPhotos;
    }
    return [pendingPhoto, ...remoteAlbumPhotos.filter((photo) => photo.uri !== pendingPhoto.uri)];
  }, [pendingPhoto, remoteAlbumPhotos]);
  const likeMutation = useMutation({
    mutationFn: (photoId: string) => eventRepository.postEventMediaLike(eventId, photoId),
    onSuccess: (updated, photoId) => {
      if (!updated) {
        showShortUserMessage(t('eventDetail.albumLikeError'));
        return;
      }
      queryClient.setQueryData<InfiniteData<FetchEventMediaResult, unknown>>(
        albumQueryKey,
        (data) => applyAlbumPhotoLike(data, eventId, photoId, updated),
      );
    },
  });
  const { mutate: likePhoto } = likeMutation;

  useEffect(() => {
    setPendingPhoto(null);
    setPendingPhotoSyncStartedAt(0);
  }, [eventId]);

  useEffect(() => {
    cacheEventAlbumPhotos(eventId, remoteAlbumPhotos);
    reapplyFinishedPhotoLikes(eventId);
  }, [eventId, remoteAlbumPhotos]);

  const awaitingVideoPoster = remoteAlbumPhotos.some(videoAwaitingPoster);
  useEffect(() => {
    if (!eventId || activeTab !== EventDetailTab.Album || !awaitingVideoPoster) {
      return undefined;
    }
    let cancelled = false;
    let attempts = 0;
    const poll = () => {
      attempts += 1;
      void eventRepository
        .fetchEventMedia(eventId, { page: 1 })
        .then((page) => {
          if (cancelled) {
            return;
          }
          queryClient.setQueryData<InfiniteData<FetchEventMediaResult, unknown>>(
            albumQueryKey,
            (current) => applyAlbumPhotoUpdates(current, page.items),
          );
        })
        .catch((error: unknown) => {
          if (!isAbortError(error)) {
            return;
          }
        });
    };
    const timer = setInterval(() => {
      if (attempts >= 20) {
        clearInterval(timer);
        return;
      }
      poll();
    }, 4000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [activeTab, albumQueryKey, awaitingVideoPoster, eventId, queryClient]);

  useEffect(() => {
    if (
      !pendingPhoto ||
      pendingPhotoSyncStartedAt === 0 ||
      dataUpdatedAt < pendingPhotoSyncStartedAt
    ) {
      return;
    }
    setPendingPhoto(null);
    setPendingPhotoSyncStartedAt(0);
  }, [dataUpdatedAt, pendingPhoto, pendingPhotoSyncStartedAt]);

  useFocusEffect(
    useCallback(() => {
      if (!eventId) {
        return undefined;
      }
      const pending = takePendingEventAlbumPhoto(eventId);
      if (!pending?.uri) {
        if (takeEventAlbumNeedsRefresh(eventId)) {
          setActiveTab(EventDetailTab.Album);
          void queryClient.invalidateQueries({ queryKey: albumQueryKey });
        }
        return undefined;
      }
      const width = pending.width && pending.width > 0 ? pending.width : 1;
      const height = pending.height && pending.height > 0 ? pending.height : 1;
      const author = authorName?.trim() || t('eventDetail.cameraAuthorFallback');
      setPendingPhoto({
        id: `local-${eventId}-${pending.uri}`,
        uri: pending.uri,
        aspectRatio: width / height,
        authorShort: author,
        likes: 0,
      });
      setPendingPhotoSyncStartedAt(Date.now());
      setActiveTab(EventDetailTab.Album);
      void queryClient.invalidateQueries({ queryKey: albumQueryKey });
      return undefined;
    }, [albumQueryKey, authorName, eventId, queryClient, setActiveTab, t]),
  );

  const refetchAlbum = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const loadMoreAlbum = useCallback(() => {
    if (!eventId || !hasNextPage || isFetchingNextPage || isFetching) {
      return;
    }
    void fetchNextPage();
  }, [eventId, fetchNextPage, hasNextPage, isFetching, isFetchingNextPage]);

  const onAlbumPhotoLike = useCallback(
    (photoId: string) => {
      if (!eventId || photoId.startsWith('local-')) {
        return;
      }
      likePhoto(photoId);
    },
    [eventId, likePhoto],
  );

  const onAlbumPhotoPress = useCallback(
    (photoId: string) => {
      if (!eventId || photoId.startsWith('local-')) {
        return;
      }
      goToEventAlbumPhotoModal(eventId, photoId);
    },
    [eventId, goToEventAlbumPhotoModal],
  );

  const exportingRef = useRef(false);
  const onAlbumPhotosExport = useCallback(() => {
    if (!eventId || !isOrganizer || exportingRef.current) {
      return;
    }
    Alert.alert(
      t('eventDetail.albumExportConfirmTitle'),
      t('eventDetail.albumExportConfirmMessage'),
      [
        { text: t('eventDetail.albumExportConfirmCancel'), style: 'cancel' },
        {
          text: t('eventDetail.albumExportConfirmSend'),
          onPress: () => {
            exportingRef.current = true;
            void (async () => {
              try {
                const ok = await eventRepository.exportEventPhotos(eventId);
                if (!ok) {
                  showShortUserMessage(t('eventDetail.albumExportError'));
                  return;
                }
                showSuccessToast(t('eventDetail.albumExportSuccess'));
              } catch (e) {
                if (!isAbortError(e)) {
                  showShortUserMessage(t('eventDetail.albumExportError'));
                }
              } finally {
                exportingRef.current = false;
              }
            })();
          },
        },
      ],
    );
  }, [eventId, isOrganizer, t]);

  useEffect(() => {
    openedAlbumPhotoIdRef.current = null;
  }, [eventId, openAlbumPhotoId]);

  useEffect(() => {
    const mediaId = openAlbumPhotoId?.trim();
    if (
      !mediaId ||
      activeTab !== EventDetailTab.Album ||
      (!isFetched && isPending) ||
      openedAlbumPhotoIdRef.current === mediaId
    ) {
      return;
    }
    openedAlbumPhotoIdRef.current = mediaId;
    goToEventAlbumPhotoModal(eventId, mediaId);
  }, [activeTab, eventId, goToEventAlbumPhotoModal, isFetched, isPending, openAlbumPhotoId]);

  return {
    albumPhotos,
    arePhotosLoaded: isFetched || !isPending,
    albumHasMore: Boolean(hasNextPage),
    isLoadingMoreAlbum: isFetchingNextPage,
    refetchAlbum,
    loadMoreAlbum,
    onAlbumPhotoLike,
    onAlbumPhotoPress,
    onAlbumPhotosExport,
    handlers: {
      onAlbumPhotoLike,
      onAlbumPhotoPress,
      onAlbumPhotosExport,
      onAlbumLoadMore: loadMoreAlbum,
    },
  };
}
