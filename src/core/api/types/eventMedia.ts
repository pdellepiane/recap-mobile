/** Row from GET /api/events/:id/media. */
export type EventMediaApiGuest = {
  id: number;
  name: string;
};

export type EventMediaApiItem = {
  id: number;
  type: string;
  path: string;
  thumbnail_path?: string;
  duration_seconds?: number;
  processing_status?: string;
  event_id: number;
  guest_id?: number;
  host_id?: number;
  guest?: EventMediaApiGuest | null;
  /** API may return a number or a numeric string. */
  likes_count?: number | string | null;
  liked_by_me?: boolean;
  can_delete?: boolean;
  created_at: string;
  updated_at: string;
};

export type EventMediaListPayload = {
  items: EventMediaApiItem[];
  total: number;
  per_page: number;
  current_page: number;
  has_more: boolean;
};

export type EventMediaListResponse = {
  data: EventMediaListPayload;
  status: boolean;
  errors: unknown;
  error: string | null;
};

/** GET /api/events/:id/media/:mediaId */
export type EventMediaItemResponse = {
  data: EventMediaApiItem | null;
  status: boolean;
  errors: unknown;
  error: string | null;
};

/** `type` values on media rows. `challenge_video` is a video attached to a challenge. */
export type EventMediaApiType = 'photo' | 'video' | 'challenge_video';

/** Per-file error codes from POST /api/events/:id/media/batch. */
export type EventMediaBatchErrorCode =
  | 'INVALID_FILE'
  | 'UNSUPPORTED_TYPE'
  | 'FILE_TOO_LARGE'
  | 'VIDEO_UPLOADS_DISABLED'
  | 'VIDEO_LIMIT_REACHED'
  | 'INVALID_VIDEO'
  | 'VIDEO_TOO_LONG'
  | 'STORAGE_ERROR';

export type EventMediaBatchApiItem = {
  /** Position of the file in the request (`files[]` order). */
  index: number;
  name?: string | null;
  status: 'ok' | 'error' | string;
  media?: EventMediaApiItem | null;
  error?: { code?: string | null; message?: string | null } | null;
};

/** POST /api/events/:id/media/batch — always 200 unless the whole batch is rejected (422). */
export type EventMediaBatchResponse = {
  data?: {
    items?: EventMediaBatchApiItem[] | null;
    uploaded?: number;
    failed?: number;
  } | null;
  status: boolean;
  errors?: unknown;
  error?: string | null;
  /** Total `media_upload` points for the whole batch (guests). */
  points_earned?: number | string | null;
};

/** POST /api/events/:id/media multipart fields. */
export type EventMediaUploadParams = {
  /** Local file URI (React Native / Expo asset). */
  fileUri: string;
  mimeType?: string;
  fileName?: string;
  event_challenge_answer_photo_id?: number;
};

/** @deprecated Use {@link EventMediaUploadParams} — API now expects multipart/form-data. */
export type EventMediaPostBody = {
  type: string;
  path: string;
  event_challenge_answer_photo_id?: number | null;
};

/** POST /api/events/:id/media response envelope. */
export type EventMediaPostData = {
  id?: number;
  path?: string;
  type?: string;
  event_id?: number;
};

export type EventMediaPostResponse = {
  status: boolean;
  data?: EventMediaPostData;
  points_earned?: number | string | null;
  errors?: unknown;
  error?: string | null;
  message?: string;
};

/** POST /api/events/:id/media/:mediaId/likes */
export type EventMediaLikeData = {
  liked: boolean;
  likes_count: number | string;
};

export type EventMediaLikeResponse = {
  data: EventMediaLikeData;
  status: boolean;
  errors: unknown;
  error: string | null;
};

/**
 * DELETE /api/events/:id/media/:mediaId — soft-delete.
 * Hosts may delete any event media; guests only media they uploaded.
 * S3 object is kept; API sets `deleted_at` on the record.
 */
export type EventMediaDeleteResponse = {
  data: unknown[];
  status: boolean;
  errors?: unknown;
  error?: string | null;
};

/** POST /api/events/:id/media/search — matched media rows (similarity order). */
export type EventMediaSearchResponse = {
  data: EventMediaApiItem[];
  status: boolean;
  errors: unknown;
  error: string | null;
};

/** POST /api/events/:id/photos/export — host zip export emailed with a time-limited link. */
export type EventPhotosExportResponse = {
  status: boolean;
  data?: unknown;
  errors?: unknown;
  error?: string | null;
  message?: string;
};
