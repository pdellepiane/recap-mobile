import { mapEventMediaApiItemToAlbumPhoto } from './eventMediaMap';
import {
  EVENT_MEDIA_BATCH_MAX_FILES,
  EVENT_MEDIA_BATCH_MAX_TOTAL_BYTES,
  type PreparedEventMediaFile,
} from './prepareEventMediaUploadFile';
import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import type {
  EventMediaBatchApiItem,
  EventMediaBatchErrorCode,
} from '@/src/core/api/types/eventMedia';

/**
 * Server codes from POST /media/batch plus client-side ones:
 * - `NOT_PROCESSED`: the file was sent but has no entry in `data.items` (e.g. PHP dropped it).
 * - `UPLOAD_FAILED`: network / unexpected error for the request that carried the file.
 * - `STORAGE_EXPIRED`: the whole batch was rejected because event storage expired (422).
 * - `BATCH_REJECTED`: any other 422 on the whole batch.
 */
export type EventMediaUploadErrorCode =
  | EventMediaBatchErrorCode
  | 'NOT_PROCESSED'
  | 'UPLOAD_FAILED'
  | 'STORAGE_EXPIRED'
  | 'BATCH_REJECTED';

export type EventMediaUploadOutcome = {
  /** Index in the list the caller passed in. */
  index: number;
  ok: boolean;
  mediaId?: number;
  /** Album row from `media`, including `thumbnail_path` when the batch response sent it. */
  photo?: AlbumPhoto;
  errorCode?: EventMediaUploadErrorCode;
  /** Server message when present (already localized by the API). */
  errorMessage?: string;
};

export type EventMediaBatchUploadResult = {
  outcomes: EventMediaUploadOutcome[];
  uploaded: number;
  failed: number;
  pointsEarned: number;
};

export type IndexedPreparedFile = {
  index: number;
  file: PreparedEventMediaFile;
};

const KNOWN_ITEM_CODES: readonly EventMediaBatchErrorCode[] = [
  'INVALID_FILE',
  'UNSUPPORTED_TYPE',
  'FILE_TOO_LARGE',
  'VIDEO_UPLOADS_DISABLED',
  'VIDEO_LIMIT_REACHED',
  'INVALID_VIDEO',
  'VIDEO_TOO_LONG',
  'STORAGE_ERROR',
];

/** Splits files into requests of at most 20 files and 200 MB (unknown sizes count as 0). */
export function chunkEventMediaBatch(files: IndexedPreparedFile[]): IndexedPreparedFile[][] {
  const chunks: IndexedPreparedFile[][] = [];
  let current: IndexedPreparedFile[] = [];
  let currentBytes = 0;
  for (const entry of files) {
    const bytes = entry.file.bytes ?? 0;
    const full =
      current.length >= EVENT_MEDIA_BATCH_MAX_FILES ||
      (current.length > 0 && currentBytes + bytes > EVENT_MEDIA_BATCH_MAX_TOTAL_BYTES);
    if (full) {
      chunks.push(current);
      current = [];
      currentBytes = 0;
    }
    current.push(entry);
    currentBytes += bytes;
  }
  if (current.length > 0) {
    chunks.push(current);
  }
  return chunks;
}

export function parsePointsEarned(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.floor(raw));
  }
  if (typeof raw === 'string') {
    const n = Number(raw.trim());
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  }
  return 0;
}

function itemErrorCode(item: EventMediaBatchApiItem): EventMediaUploadErrorCode {
  const code = item.error?.code?.trim().toUpperCase() ?? '';
  return (KNOWN_ITEM_CODES as readonly string[]).includes(code)
    ? (code as EventMediaBatchErrorCode)
    : 'UPLOAD_FAILED';
}

/**
 * Maps `data.items` back to the files that were sent. Items are matched by `index`
 * (position in this request); files without an item are reported as `NOT_PROCESSED`.
 */
export function outcomesFromBatchItems(
  sent: IndexedPreparedFile[],
  items: EventMediaBatchApiItem[] | null | undefined,
): EventMediaUploadOutcome[] {
  const byIndex = new Map<number, EventMediaBatchApiItem>();
  (Array.isArray(items) ? items : []).forEach((item, position) => {
    const index = typeof item?.index === 'number' ? item.index : position;
    if (!byIndex.has(index)) {
      byIndex.set(index, item);
    }
  });
  return sent.map((entry, position) => {
    const item = byIndex.get(position);
    if (!item) {
      return { index: entry.index, ok: false, errorCode: 'NOT_PROCESSED' };
    }
    const mediaId = item.media?.id;
    if (item.status === 'ok' && typeof mediaId === 'number') {
      const photo = item.media ? mapEventMediaApiItemToAlbumPhoto(item.media) : null;
      return { index: entry.index, ok: true, mediaId, ...(photo ? { photo } : {}) };
    }
    const message = item.error?.message?.trim();
    return {
      index: entry.index,
      ok: false,
      errorCode: itemErrorCode(item),
      ...(message ? { errorMessage: message } : {}),
    };
  });
}

function collectStrings(value: unknown, out: string[], depth = 0): void {
  if (depth > 3 || value == null) {
    return;
  }
  if (typeof value === 'string') {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((v) => collectStrings(v, out, depth + 1));
    return;
  }
  if (typeof value === 'object') {
    Object.values(value as Record<string, unknown>).forEach((v) =>
      collectStrings(v, out, depth + 1),
    );
  }
}

/** 422 on the whole batch: storage expired, or a batch limit was exceeded. */
export function batchRejectionCode(body: unknown): 'STORAGE_EXPIRED' | 'BATCH_REJECTED' {
  const strings: string[] = [];
  collectStrings(body, strings);
  return strings.some((s) => s.toUpperCase().includes('STORAGE_EXPIRED'))
    ? 'STORAGE_EXPIRED'
    : 'BATCH_REJECTED';
}

export function batchRejectionMessage(body: unknown): string | undefined {
  if (body && typeof body === 'object') {
    const o = body as Record<string, unknown>;
    if (typeof o.error === 'string' && o.error.trim()) {
      return o.error.trim();
    }
    if (typeof o.message === 'string' && o.message.trim()) {
      return o.message.trim();
    }
  }
  return undefined;
}

export function summarizeOutcomes(
  outcomes: EventMediaUploadOutcome[],
  pointsEarned: number,
): EventMediaBatchUploadResult {
  const sorted = [...outcomes].sort((a, b) => a.index - b.index);
  const uploaded = sorted.filter((o) => o.ok).length;
  return { outcomes: sorted, uploaded, failed: sorted.length - uploaded, pointsEarned };
}
