import type { EventDetailGuestsPayload } from './eventGuestsPayload';

export type EventDetailHostItem = {
  id?: number;
  user_id?: number;
  name?: string;
  email?: string;
  avatar?: string | null;
  status?: string | null;
  confirmed?: boolean | number;
  has_responded?: number;
};

/** GET /api/events/:id — full event resource. */
export type EventDetailData = {
  id: number;
  slug: string;
  name: string;
  hosts: string | EventDetailHostItem[];
  type: string;
  datetime: string;
  with_time: boolean | number;
  stage: string;
  city: string;
  country_code?: string;
  location: string;
  location_url?: string;
  cover: string;
  is_visible: boolean | number;
  is_public: boolean | number;
  user_id: number;
  timezone: string;
  /** Omitted on older responses; treat as empty buckets when missing. */
  guests?: EventDetailGuestsPayload;
  /** When omitted, UI may default until PATCH or a newer payload supplies it. */
  show_guest_list?: boolean;
  /** Event join invitation code (6-char alphanumeric when present). */
  invitation_code?: string;
  created_at: string;
  updated_at: string;
  /**
   * Feature gates for this event. Omitted on older payloads.
   * Buttons for a feature stay hidden unless its flag is true.
   */
  plan?: {
    key?: string;
    max_guests?: number;
    storage_expires_at?: string;
    storage_deletes_at?: string;
    has_facial_recognition?: boolean;
    has_recap?: boolean;
    has_unlimited_guests?: boolean;
    blocked_media_count?: number;
    purchases_enabled?: boolean;
  };
};

export type EventDetailApiResponse = {
  data: EventDetailData;
  status: boolean;
  errors: unknown;
  error: string | null;
};
