import {
  clearEventMediaDraft,
  draftItemToUploadSource,
  draftVideoRange,
  getEventMediaDraft,
  type EventMediaDraftItem,
  type VideoTrimRange,
} from '../../data/eventMediaDraft';
import {
  cleanEventVideoTrimFiles,
  compressEventVideo,
  eventVideoFirstFrame,
} from '../../data/eventVideoTrim';
import { useEventMediaBatchUpload } from './useEventMediaBatchUpload';
import analytics from '@/src/core/analytics';
import { useMountedRef } from '@/src/core/hooks/useMountedRef';
import type { EventMediaUploadSource } from '@/src/features/events/data/prepareEventMediaUploadFile';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, BackHandler } from 'react-native';

export type EventMediaTrimProgress = { done: number; total: number };

/**
 * Album upload preview (WhatsApp-style): selected item on stage, inline video trim range,
 * bottom strip with tap-again-to-remove, then compress/cut videos + batch upload.
 */
export function useEventMediaPreviewScreen(eventId: string) {
  const { t } = useTranslation();
  const { goBack, dismissToEventDetail } = useCoordinator();
  const [items, setItems] = useState<EventMediaDraftItem[]>(() => getEventMediaDraft(eventId));
  const [selectedId, setSelectedId] = useState<string | null>(() => items[0]?.id ?? null);
  const [trimProgress, setTrimProgress] = useState<EventMediaTrimProgress | null>(null);
  const { batchUpload, isBatchUploading, uploadMediaBatch } = useEventMediaBatchUpload(eventId);
  const busyRef = useRef(false);
  const framesRequestedRef = useRef(new Set<string>());
  const mountedRef = useMountedRef();

  const isBusy = trimProgress != null || isBatchUploading;
  const selected = items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  // Nothing left to preview (all removed, or the app was restored on this route): leave.
  useEffect(() => {
    if (items.length === 0 && !busyRef.current) {
      goBack();
    }
  }, [goBack, items.length]);

  // First-frame thumbnails for videos in the strip.
  useEffect(() => {
    const pending = items.filter(
      (item) =>
        item.kind === 'video' && !item.thumbnail && !framesRequestedRef.current.has(item.id),
    );
    if (pending.length === 0) {
      return;
    }
    void (async () => {
      for (const item of pending) {
        framesRequestedRef.current.add(item.id);
        const frame = await eventVideoFirstFrame(item.uri);
        if (frame && mountedRef.current) {
          setItems((current) =>
            current.map((entry) => (entry.id === item.id ? { ...entry, thumbnail: frame } : entry)),
          );
        }
      }
    })();
  }, [items, mountedRef]);

  // Drop the hand-off draft and any cut copies when leaving (not mid-upload).
  useEffect(
    () => () => {
      clearEventMediaDraft(eventId);
      if (!busyRef.current) {
        cleanEventVideoTrimFiles();
      }
    },
    [eventId],
  );

  const onSelect = useCallback((id: string) => {
    setSelectedId(id);
  }, []);

  const onRemove = useCallback(
    (id: string) => {
      if (busyRef.current) {
        return;
      }
      const index = items.findIndex((item) => item.id === id);
      const next = items.filter((item) => item.id !== id);
      setItems(next);
      setSelectedId(next[Math.min(Math.max(index, 0), next.length - 1)]?.id ?? null);
    },
    [items],
  );

  const onVideoDurationKnown = useCallback((id: string, durationMs: number) => {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, durationMs } : item)));
  }, []);

  const onVideoRangeCommit = useCallback((id: string, range: VideoTrimRange) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, trimStartMs: range.startMs, trimEndMs: range.endMs } : item,
      ),
    );
  }, []);

  const onUpload = useCallback(async () => {
    if (busyRef.current || items.length === 0) {
      return;
    }
    busyRef.current = true;
    try {
      // 1) Compress every video (and cut the ones with a range, or longer than 60 s).
      const videos = items.filter((item) => item.kind === 'video');
      const processedUris = new Map<string, string>();
      let cutCount = 0;
      if (videos.length > 0) {
        setTrimProgress({ done: 0, total: videos.length });
        for (const [index, item] of videos.entries()) {
          const range = draftVideoRange(item);
          try {
            processedUris.set(item.id, await compressEventVideo(item.uri, range));
            if (range) {
              cutCount += 1;
            }
          } catch (error) {
            if (!range) {
              // Nothing to cut: upload the original rather than block the user.
              console.warn(
                '[eventMediaPreview] video compression failed, uploading original',
                error,
              );
              processedUris.set(item.id, item.uri);
              if (mountedRef.current) {
                setTrimProgress({ done: index + 1, total: videos.length });
              }
              continue;
            }
            if (mountedRef.current) {
              setSelectedId(item.id);
              Alert.alert(
                t('eventDetail.mediaPreviewTrimErrorTitle'),
                t('eventDetail.mediaPreviewTrimError'),
                [{ text: t('common.ok') }],
              );
            }
            return;
          }
          if (mountedRef.current) {
            setTrimProgress({ done: index + 1, total: videos.length });
          }
        }
        void analytics.trackEvent(analytics.events.tap_select_photo_from_gallery, {
          eventId,
          what: 'album_videos_compressed',
          why: 'user_photo_upload',
          count: videos.length,
          cutCount,
        });
      }
      if (mountedRef.current) {
        setTrimProgress(null);
      }

      // 2) Batch upload in the order shown.
      const sources: EventMediaUploadSource[] = items.map((item) =>
        draftItemToUploadSource(item, processedUris.get(item.id)),
      );
      const previewUri = items.find((item) => item.kind === 'photo')?.uri;
      const stored = await uploadMediaBatch(sources, previewUri);
      if (stored) {
        cleanEventVideoTrimFiles();
        dismissToEventDetail(eventId);
      }
    } finally {
      busyRef.current = false;
      if (mountedRef.current) {
        setTrimProgress(null);
      }
    }
  }, [dismissToEventDetail, eventId, items, mountedRef, t, uploadMediaBatch]);

  const onClose = useCallback(() => {
    if (busyRef.current) {
      return;
    }
    goBack();
  }, [goBack]);

  // Android back: ignored while cutting/uploading.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => busyRef.current);
    return () => subscription.remove();
  }, []);

  return {
    t,
    items,
    selected,
    isBusy,
    trimProgress,
    batchUpload,
    onSelect,
    onRemove,
    onVideoDurationKnown,
    onVideoRangeCommit,
    onUpload,
    onClose,
  };
}
