/** Nested under GET /api/events/:id/challenges items when the guest has submitted an answer. */
export type EventChallengeGuestAnswerApi = {
  id?: string;
  guest_id?: string;
  event_challenge_option_id?: string;
  /** Present for `open` challenges. */
  text_answer?: string | null;
  points?: string | number;
  photos?: string;
  created_at?: string;
  updated_at?: string;
};

/** Row from GET /api/events/:id/challenges. */
export type EventChallengeApiItem = {
  id: number;
  type: string;
  title: string;
  question: string;
  points: number;
  position: number;
  is_active: boolean;
  event_id: number;
  event_host_id: number;
  /** JSON string, or decoded array of strings / `{ option?, text?, is_correct }` (GET challenges). */
  options?: string | null | unknown[];
  /** Guest answers / submissions count (if API exposes it). */
  responses_count?: number;
  answers_count?: number;
  current_guest_answer?: EventChallengeGuestAnswerApi | null;
  created_at: string;
  updated_at: string;
};

export type EventChallengesListResponse = {
  data: EventChallengeApiItem[];
  status: boolean;
  errors: unknown;
  error: string | null;
};

/** GET /api/events/:id/challenges/pending */
export type EventChallengesPendingData = {
  has_pending: boolean;
  pending_count?: number;
};

export type EventChallengesPendingResponse = {
  data: EventChallengesPendingData;
  status: boolean;
  errors: unknown;
  error: string | null;
};

export type EventChallengeOptionPostBody = {
  option: string;
  /** 1-based index per API validation (`position` ≥ 1). */
  position: number;
  points: number;
};

export type EventChallengePostBody = {
  /** API: `question` | `open` | `picture`. `points` defaults to 0 when omitted. */
  type: string;
  title: string;
  question: string;
  points: number;
  position: number;
  is_active: boolean;
  /** Required for `question`; omit for `open`. */
  options?: EventChallengeOptionPostBody[];
  /** Required when options have a correct choice; omit for `open`. */
  correct_option_index?: number;
};

/** PUT /api/events/:id/challenges/:challengeId — same shape as create. */
export type EventChallengePutBody = EventChallengePostBody;

export type EventChallengeUpdateResponse = {
  data: EventChallengeApiItem;
  status: boolean;
  errors: unknown;
  error: string | null;
};

export type EventChallengeCreateResponse = {
  data: EventChallengeApiItem;
  status: boolean;
  errors: unknown;
  error: string | null;
};

/** DELETE /api/events/:id/challenges/:challengeId — host creator only. */
export type EventChallengeDeleteResponse = {
  data?: Record<string, never>;
  status: boolean;
  errors?: unknown;
  error?: string | null;
};

/** POST /api/events/:id/challenges/:challengeId/answers */
export type EventChallengeAnswerPostBody = {
  event_challenge_option_id?: number;
  media_ids?: number[];
  /** Free-text answer for `open` challenges (max 2000). */
  text_answer?: string;
};

export type EventChallengeAnswerPostResponse = {
  /** Full challenge row; earned points live under `current_guest_answer.points`. */
  data?: EventChallengeApiItem;
  status: boolean;
  errors?: unknown;
  error?: string | null;
  message?: string;
};
