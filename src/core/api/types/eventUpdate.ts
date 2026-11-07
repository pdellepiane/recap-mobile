import type { EventDetailApiResponse } from './eventDetail';

/**
 * PATCH /api/events/:id — hosts only. At least one field must be set.
 * Datetime is UTC `Y-m-d H:i:s` when sent.
 */
export type EventUpdatePatchBody = {
  name?: string;
  type?: string;
  datetime?: string;
  with_time?: boolean;
  timezone?: string;
  city?: string;
  /** ISO 3166-1 alpha-2. */
  country_code?: string;
  /** Remote URL of the event cover image. */
  cover_image?: string;
};

export type EventUpdatePatchResponse = EventDetailApiResponse;
