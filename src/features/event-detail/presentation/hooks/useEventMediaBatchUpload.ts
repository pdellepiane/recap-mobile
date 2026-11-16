import { presentEventMediaBatchUploadResult } from '../../data/eventMediaBatchUploadMessage';
import { showEventMediaUploadErrorAlert } from '../../data/eventMediaUploadErrorMessage';
import { setCachedEventAlbumPhoto } from '../../data/eventAlbumPhotoCache';
import { markEventAlbumNeedsRefresh } from '../../data/pendingEventAlbumPhoto';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { useMountedRef } from '@/src/core/hooks/useMountedRef';
import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import type { FetchEventMediaResult } from '@/src/features/events/data/repositories/EventRepository';
import type { EventMediaUploadSource } from '@/src/features/events/data/prepareEventMediaUploadFile';
import { useTranslation } from '@/src/i18n';
import { showSuccessToast } from '@/src/ui';
import { useQueryClient, type InfiniteData } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';

function prependUploadedAlbumPhotos(
  data: InfiniteData<FetchEventMediaResult, unknown> | undefined,
  photos: AlbumPhoto[],
): InfiniteData<FetchEventMediaResult, unknown> | undefined {
  if (photos.length === 0) {
    return data;
  }
  if (!data || data.pages.length === 0) {
    return {
      pageParams: [1],
      pages: [{ items: photos, hasMore: false, currentPage: 1, total: photos.length }],
    };
  }
  const known = new Set(data.pages.flatMap((page) => page.items.map((photo) => photo.id)));
  const fresh = photos.filter((photo) => !known.has(photo.id));
  const pages = data.pages.map((page) => ({
    ...page,
    items: page.items.map((photo) => {
      const uploaded = photos.find((item) => item.id === photo.id);
      if (!uploaded) {
        return photo;
      }
      return {
        ...photo,
        thumbnailUri: uploaded.thumbnailUri ?? photo.thumbnailUri,
        mediaType: uploaded.mediaType ?? photo.mediaType,
        durationSeconds: uploaded.durationSeconds ?? photo.durationSeconds,
        processingStatus: uploaded.processingStatus ?? photo.processingStatus,
      };
    }),
  }));
  const [first, ...rest] = pages;
  return {
    ...data,
    pages: [{ ...first, items: [...fresh, ...first.items] }, ...rest],
  };
}

export type EventMediaBatchUploadState = {
  total: number;
  done: number;
  /** First photo, used as the blurred backdrop while uploading. */
  previewUri?: string;
};

/**
 * Album batch upload (POST /media/batch with POST /media fallback), progress state,
 * result toast/alert, and album/recap/stories refresh.
 */
export function useEventMediaBatchUpload(eventId: string) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const mountedRef = useMountedRef();
  const [batchUpload, setBatchUpload] = useState<EventMediaBatchUploadState | null>(null);
  const uploadingRef = useRef(false);

  /** Resolves true when at least one file was stored. */
  const uploadMediaBatch = useCallback(
    async (sources: EventMediaUploadSource[], previewUri?: string): Promise<boolean> => {
      if (!eventId || sources.length === 0 || uploadingRef.current) {
        return false;
      }
      uploadingRef.current = true;
      setBatchUpload({ total: sources.length, done: 0, previewUri });
      void analytics.trackEvent(analytics.events.tap_select_photo_from_gallery, {
        eventId,
        what: 'album_media_batch_upload',
        why: 'user_photo_upload',
        count: sources.length,
        videos: sources.filter((source) => source.kind === 'video').length,
      });
      try {
        const result = await eventRepository.uploadEventMediaBatch(eventId, sources, (progress) => {
          if (mountedRef.current) {
            setBatchUpload({ ...progress, previewUri });
          }
        });
        if (result.uploaded > 0) {
          const uploadedPhotos = result.outcomes.flatMap((outcome) =>
            outcome.photo ? [outcome.photo] : [],
          );
          uploadedPhotos.forEach((photo) => setCachedEventAlbumPhoto(eventId, photo));
          queryClient.setQueryData<InfiniteData<FetchEventMediaResult, unknown>>(
            ['event', eventId, 'album'],
            (current) => prependUploadedAlbumPhotos(current, uploadedPhotos),
          );
          markEventAlbumNeedsRefresh(eventId);
          void queryClient.invalidateQueries({ queryKey: ['event', eventId, 'album'] });
          void queryClient.invalidateQueries({ queryKey: ['event', eventId, 'recap'] });
          void eventRepository.fetchEventStorySlides(eventId).catch(() => undefined);
        }
        return presentEventMediaBatchUploadResult(result, t, showSuccessToast);
      } catch (e) {
        showEventMediaUploadErrorAlert(e, t);
        return false;
      } finally {
        uploadingRef.current = false;
        if (mountedRef.current) {
          setBatchUpload(null);
        }
      }
    },
    [eventId, mountedRef, queryClient, t],
  );

  return { batchUpload, isBatchUploading: batchUpload != null, uploadMediaBatch };
}
