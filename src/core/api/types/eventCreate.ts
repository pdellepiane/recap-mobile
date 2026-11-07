import type { EventDetailApiResponse } from './eventDetail';

/** POST /api/events — create an in-app event (`provider = recap`). */
export type EventCreatePostBody = {
  name: string;
  /** Event type from the selected Google Place (e.g. wedding, restaurant). */
  type?: string;
  /** UTC datetime as `Y-m-d H:i:s`. Omitted when the event has no date yet. */
  datetime?: string;
  /** False for date-only events. Defaults to true on the API. */
  with_time?: boolean;
  /** IANA timezone. Defaults to the server timezone when omitted. */
  timezone?: string;
  city?: string;
  /** ISO 3166-1 alpha-2. */
  country_code?: string;
  /** Remote URL of the event cover image. */
  cover_image?: string;
};

export type EventCreatePostResponse = EventDetailApiResponse;
