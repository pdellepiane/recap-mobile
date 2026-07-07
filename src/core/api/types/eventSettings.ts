/** PATCH /api/events/:id/settings */
export type EventSettingsPatchBody = {
  is_public: boolean;
  is_visible: boolean;
};

export type EventSettingsPatchData = {
  is_public: boolean;
  is_visible: boolean;
};

export type EventSettingsPatchResponse = {
  data: EventSettingsPatchData;
  status: boolean;
  errors: unknown;
  error: string | null;
};
