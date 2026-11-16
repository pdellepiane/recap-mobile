/** Album photos and videos on the event detail Álbum tab (from GET /api/events/:id/media). */

export type AlbumMediaType = 'photo' | 'video';

export type AlbumPhoto = {
  id: string;
  /** Full-size photo, or the video file for `mediaType: 'video'`. */
  uri: string;
  /** Omitted for photos (legacy rows / local pending photos). */
  mediaType?: AlbumMediaType;
  /** Video length from GET media `duration_seconds`. */
  durationSeconds?: number;
  /** GET media `processing_status` (videos are transcoded / thumbnailed server side). */
  processingStatus?: string;
  /** GET media `thumbnail_path` when present. */
  thumbnailUri?: string;
  /** Width / height ratio for the image `aspectRatio` in RN. */
  aspectRatio: number;
  /** Truncated display name (e.g. "Em…"). */
  authorShort: string;
  authorAvatarUrl?: string;
  likes: number;
  /** From GET `liked_by_me` when present; updated after POST …/likes. */
  likedByMe?: boolean;
  /** From GET `can_delete` when present. */
  canDelete?: boolean;
};

export function isAlbumVideo(photo: Pick<AlbumPhoto, 'mediaType'> | null | undefined): boolean {
  return photo?.mediaType === 'video';
}

/** `m:ss` label for a video badge; empty when the length is unknown. */
export function formatAlbumVideoDuration(seconds: number | undefined): string {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) {
    return '';
  }
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}
