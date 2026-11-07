import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type { EventMediaApiItem } from '@/src/core/api/types';
import type { AlbumPhoto } from '@/src/features/event-detail/data/eventAlbum';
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

function photoMediaItems(items: EventMediaApiItem[]): EventMediaApiItem[] {
  return items
    .filter((r) => (r.type ?? '').trim().toLowerCase() === 'photo')
    .filter((r) => r.path?.trim());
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
  return photoMediaItems(items)
    .sort((a, b) => compareMediaByCreatedAt(a, b, false))
    .map((r) => ({
      id: String(r.id),
      imageUrl: resolveApiAssetUrl(r.path),
    }));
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
  };
}

/** Maps GET /api/events/:id/media rows to album grid items (newest first). */
export function mapEventMediaApiToAlbumPhotos(items: EventMediaApiItem[]): AlbumPhoto[] {
  return photoMediaItems(items)
    .sort((a, b) => compareMediaByCreatedAt(a, b, true))
    .map(mapAlbumPhoto);
}
