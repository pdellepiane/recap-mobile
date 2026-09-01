/** GET /api/clip/event/:invitationCode — event shown on the Clip landing screen. */
export type ClipEventData = {
  id: number;
  name: string;
  cover: string;
  datetime: string;
  city: string;
  location: string;
};

export type ClipEventResponse = {
  data: ClipEventData;
  status: boolean;
};

/** POST /api/clip/start */
export type ClipStartRequest = {
  name: string;
  invitation_code: string;
  event_id: number;
};

export type ClipStartResponseData = {
  token: string;
  token_type: string;
  event?: ClipEventData | Array<ClipEventData | null> | null;
};

export type ClipStartResponse = {
  data: ClipStartResponseData;
  status: boolean;
};

/** POST /api/clip/merge */
export type ClipMergeRequest = {
  clip_token: string;
};

export type ClipMergeResponseData = {
  merged_events: number[];
};

export type ClipMergeResponse = {
  data: ClipMergeResponseData;
  status: boolean;
};
