import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type { EventMediaApiItem } from '@/src/core/api/types';
import type { AlbumMediaType, AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
import type { EventStorySlide } from '@/src/features/event-detail/data/eventStories';
import i18n from '@/src/i18n/i18n';

/** True when GET media or recap marks the photo as liked by the current user. */
export function isMediaLikedByMe(raw: unknown): boolean {
  return raw === true || raw === 1 || raw === '1';
}

/** Coerce API `likes_count` (number or numeric string) to a non-negative integer. */
export function normalizeMediaLikesCount(raw: unknown): number {
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return Math.max(0, Math.floor(raw));
  }
  if (typeof raw === 'string') {
    const n = Number(raw.trim());
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0;
  }
  return 0;
}

function mediaAuthorShort(item: EventMediaApiItem): string {
  const name = item.guest?.name?.trim();
  if (name) {
    return name;
  }
  return i18n.t('challenges.photoLabel');
}

/** `photo`, `video`, or null for anything else. Rows without `type` are legacy photos. */
export function eventMediaKind(item: Pick<EventMediaApiItem, 'type'>): AlbumMediaType | null {
  const type = (item.type ?? 'photo').trim().toLowerCase();
  if (type === 'photo' || type === 'image') {
    return 'photo';
  }
  if (type === 'video' || type === 'challenge_video') {
    return 'video';
  }
  return null;
}

/** Videos the server could not process are hidden from album, stories and recap. */
export function isEventMediaProcessingFailed(
  item: Pick<EventMediaApiItem, 'processing_status'>,
): boolean {
  const status = item.processing_status?.trim().toLowerCase() ?? '';
  return status === 'failed' || status === 'error';
}

/** Photo and (playable) video rows with a path. */
export function albumMediaItems(items: EventMediaApiItem[]): EventMediaApiItem[] {
  return items.filter((r) => {
    if (!r.path?.trim()) {
      return false;
    }
    const kind = eventMediaKind(r);
    if (kind === 'photo') {
      return true;
    }
    return kind === 'video' && !isEventMediaProcessingFailed(r);
  });
}

function durationSeconds(raw: unknown): number | undefined {
  const n = typeof raw === 'string' ? Number(raw.trim()) : raw;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : undefined;
}

function compareMediaByCreatedAt(
  a: EventMediaApiItem,
  b: EventMediaApiItem,
  newestFirst: boolean,
): number {
  const ta = Date.parse(a.created_at ?? '');
  const tb = Date.parse(b.created_at ?? '');
  if (!Number.isFinite(ta) && !Number.isFinite(tb)) {
    return 0;
  }
  if (!Number.isFinite(ta)) {
    return 1;
  }
  if (!Number.isFinite(tb)) {
    return -1;
  }
  return newestFirst ? tb - ta : ta - tb;
}

/** Maps GET /api/events/:id/media rows to story slides (oldest first). */
export function mapEventMediaApiToStorySlides(items: EventMediaApiItem[]): EventStorySlide[] {
  return albumMediaItems(items)
    .sort((a, b) => compareMediaByCreatedAt(a, b, false))
    .map((r): EventStorySlide => {
      if (eventMediaKind(r) !== 'video') {
        return { id: String(r.id), imageUrl: resolveApiAssetUrl(r.path) };
      }
      const thumbnailPath = r.thumbnail_path?.trim();
      const seconds = durationSeconds(r.duration_seconds);
      return {
        id: String(r.id),
        imageUrl: thumbnailPath ? resolveApiAssetUrl(thumbnailPath) : '',
        videoUrl: resolveApiAssetUrl(r.path),
        ...(seconds ? { durationMs: Math.round(seconds * 1000) } : {}),
      };
    });
}

function mapAlbumPhoto(r: EventMediaApiItem): AlbumPhoto {
  const thumbnailPath = r.thumbnail_path?.trim();
  return {
    id: String(r.id),
    uri: resolveApiAssetUrl(r.path),
    aspectRatio: 1,
    authorShort: mediaAuthorShort(r),
    authorAvatarUrl: undefined,
    likes: normalizeMediaLikesCount(r.likes_count),
    ...(isMediaLikedByMe(r.liked_by_me) ? { likedByMe: true } : {}),
    ...(r.can_delete === true ? { canDelete: true } : {}),
    ...(thumbnailPath ? { thumbnailUri: resolveApiAssetUrl(thumbnailPath) } : {}),
    ...(eventMediaKind(r) === 'video' ? videoFields(r) : {}),
  };
}

function videoFields(r: EventMediaApiItem): Partial<AlbumPhoto> {
  const seconds = durationSeconds(r.duration_seconds);
  const status = r.processing_status?.trim();
  return {
    mediaType: 'video',
    ...(seconds ? { durationSeconds: seconds } : {}),
    ...(status ? { processingStatus: status } : {}),
  };
}

/** Maps GET /api/events/:id/media rows to album grid items (photos and videos, newest first). */
export function mapEventMediaApiToAlbumPhotos(items: EventMediaApiItem[]): AlbumPhoto[] {
  return albumMediaItems(items)
    .sort((a, b) => compareMediaByCreatedAt(a, b, true))
    .map(mapAlbumPhoto);
}

/** One media row, including `thumbnail_path` from POST /media/batch. */
export function mapEventMediaApiItemToAlbumPhoto(item: EventMediaApiItem): AlbumPhoto | null {
  return mapEventMediaApiToAlbumPhotos([item])[0] ?? null;
}
