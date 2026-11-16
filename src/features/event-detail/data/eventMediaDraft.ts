import type { EventMediaUploadSource } from '@/src/features/events/data/prepareEventMediaUploadFile';
import type { VideoThumbnail } from 'expo-video';

/** Longest video the album accepts; longer ones are cut to this when uploading. */
export const EVENT_VIDEO_MAX_MS = 60_000;
/**
 * Upload size per second after compression (~1.2 Mbps video + 96 kbps audio), for the
 * size shown in the preview. A 17 s clip is about 2.6 MB.
 */
export const EVENT_VIDEO_COMPRESSED_BYTES_PER_SECOND = (1_200_000 + 96_000) / 8;
/** Shortest clip the trimmer allows. */
export const EVENT_VIDEO_MIN_MS = 1000;
/** Ranges this close to the file's edges count as "whole video" (no trim needed). */
const FULL_RANGE_SLACK_MS = 400;

export type VideoTrimRange = { startMs: number; endMs: number };

/** One picked photo/video waiting in the album upload preview. */
export type EventMediaDraftItem = {
  /** Stable local id. */
  id: string;
  kind: 'photo' | 'video';
  /** Picked file. Videos are compressed (and cut, when a range is set) at upload time. */
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
  width?: number;
  height?: number;
  /** Full video length in ms (picker, or the player once loaded). Null when unknown. */
  durationMs?: number | null;
  /** Range picked in the preview's timeline. */
  trimStartMs?: number;
  trimEndMs?: number;
  /** First frame used in the bottom strip for videos. */
  thumbnail?: VideoThumbnail;
};

/**
 * Range to upload for a video: the one picked in the timeline, otherwise the first 60 s
 * of a longer video. Null means "upload the whole file".
 */
export function draftVideoRange(item: EventMediaDraftItem): VideoTrimRange | null {
  if (item.kind !== 'video') {
    return null;
  }
  const duration = item.durationMs ?? null;
  if (item.trimStartMs != null && item.trimEndMs != null && item.trimEndMs > item.trimStartMs) {
    const range = { startMs: item.trimStartMs, endMs: item.trimEndMs };
    if (duration != null && isWholeVideo(range, duration)) {
      return null;
    }
    return range;
  }
  if (duration != null && duration > EVENT_VIDEO_MAX_MS + FULL_RANGE_SLACK_MS) {
    return { startMs: 0, endMs: EVENT_VIDEO_MAX_MS };
  }
  return null;
}

function isWholeVideo(range: VideoTrimRange, durationMs: number): boolean {
  return (
    range.startMs <= FULL_RANGE_SLACK_MS &&
    range.endMs >= durationMs - FULL_RANGE_SLACK_MS &&
    durationMs <= EVENT_VIDEO_MAX_MS + FULL_RANGE_SLACK_MS
  );
}

/** Initial timeline selection for a video of `durationMs`. */
export function draftVideoInitialRange(
  item: EventMediaDraftItem,
  durationMs: number,
): VideoTrimRange {
  if (
    item.trimStartMs != null &&
    item.trimEndMs != null &&
    item.trimEndMs > item.trimStartMs &&
    item.trimEndMs <= durationMs
  ) {
    return { startMs: item.trimStartMs, endMs: item.trimEndMs };
  }
  return { startMs: 0, endMs: Math.min(durationMs, EVENT_VIDEO_MAX_MS) };
}

/** Length that will be uploaded (selected range, or the whole video). */
export function draftVideoSelectedMs(item: EventMediaDraftItem): number | null {
  const range = draftVideoRange(item);
  if (range) {
    return range.endMs - range.startMs;
  }
  return item.durationMs ?? null;
}

/** `processedUri` is the compressed/cut copy of a video (or its own uri when left as is). */
export function draftItemToUploadSource(
  item: EventMediaDraftItem,
  processedUri?: string,
): EventMediaUploadSource {
  if (processedUri && processedUri !== item.uri) {
    // A new mp4: let the uploader infer name/size from it.
    return { uri: processedUri, kind: 'video', mimeType: 'video/mp4' };
  }
  return {
    uri: item.uri,
    kind: item.kind,
    mimeType: item.mimeType,
    fileName: item.fileName,
    fileSize: item.fileSize,
  };
}

/** "851 KB" / "12.4 MB". */
export function formatDraftBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const draftsByEventId = new Map<string, EventMediaDraftItem[]>();

/** Hands the picked media from the camera screen to the preview route. */
export function setEventMediaDraft(eventId: string, items: EventMediaDraftItem[]) {
  draftsByEventId.set(eventId, items);
}

export function getEventMediaDraft(eventId: string): EventMediaDraftItem[] {
  return draftsByEventId.get(eventId) ?? [];
}

export function clearEventMediaDraft(eventId: string) {
  draftsByEventId.delete(eventId);
}
