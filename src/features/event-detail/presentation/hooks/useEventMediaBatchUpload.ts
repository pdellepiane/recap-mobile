import { presentEventMediaBatchUploadResult } from '../../data/eventMediaBatchUploadMessage';
import { showEventMediaUploadErrorAlert } from '../../data/eventMediaUploadErrorMessage';
import { markEventAlbumNeedsRefresh } from '../../data/pendingEventAlbumPhoto';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { useMountedRef } from '@/src/core/hooks/useMountedRef';
import type { EventMediaUploadSource } from '@/src/features/events/data/prepareEventMediaUploadFile';
import { useTranslation } from '@/src/i18n';
import { showSuccessToast } from '@/src/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';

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
