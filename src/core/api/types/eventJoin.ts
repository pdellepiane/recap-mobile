/** POST /api/events/join — join an event with a 6-character invitation code. */
export type EventJoinPostBody = {
  invitation_code: string;
};

export type EventJoinPostResponse = {
  status: boolean;
  data?: {
    event_id: number | string;
  };
  message?: string;
};
