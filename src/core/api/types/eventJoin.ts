/** POST /api/events/join-by-code — join an event with a 6-character invitation code. */
export type EventJoinByCodePostBody = {
  code: string;
};

export type EventJoinByCodePostResponse = {
  status: boolean;
  data?: {
    event_id: number | string;
  };
  message?: string;
};
