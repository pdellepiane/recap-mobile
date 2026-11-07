import type { AlbumPhoto } from './eventAlbum';

/**
 * Soft-delete gate for DELETE /api/events/:id/media/:mediaId.
 * Hosts (organizers) may remove any album photo; guests only when GET media
 * sent `can_delete` (uploader). Local optimistic rows cannot be deleted remotely.
 */
export function canDeleteEventAlbumPhoto(
  photo: AlbumPhoto | null | undefined,
  isOrganizer: boolean,
): photo is AlbumPhoto {
  if (photo == null || photo.id.startsWith('local-')) {
    return false;
  }
  return photo.canDelete === true || isOrganizer;
}
