import type { AlbumPhoto } from './eventAlbum';

/**
 * Persisted album photo may be deleted when GET media sent `can_delete`
 * or the signed-in user is an event organizer.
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
