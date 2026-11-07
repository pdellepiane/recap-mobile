import type { EventDetailData } from './eventDetail';

/** GET /api/integrations/sinenvolturas/events — one upcoming host event. */
export type SinEnvolturasEventItem = {
  id: number;
  name: string;
  type: string;
  /** UTC datetime. */
  datetime: string;
  /** IANA timezone used to display `datetime`. */
  timezone: string;
  with_time: boolean | number;
  city: string;
  country: string;
  country_code: string;
  cover_image: string | null;
  imported: boolean;
  recap_plan: string | null;
  /** Local Recap event id once imported. `0` / null when not imported yet. */
  recap_event_id: number | null;
};

export type SinEnvolturasEventsListResponse = {
  data: {
    events: SinEnvolturasEventItem[];
  } | null;
  status: boolean;
  errors: unknown;
  error: string | null;
};

/**
 * POST /api/integrations/sinenvolturas/events/:id/import.
 * `data` is the created Recap event, same shape as GET /api/events/:id.
 */
export type SinEnvolturasImportResponse = {
  data: EventDetailData | null;
  status: boolean;
  errors: unknown;
  error: string | null;
};
