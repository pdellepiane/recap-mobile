/** Album photos on the event detail Álbum tab (from GET /api/events/:id/media). */

export type AlbumPhoto = {
  id: string;
  uri: string;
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
