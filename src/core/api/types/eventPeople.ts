/** GET /api/events/:id/people item. */
export type EventPersonApiItem = {
  id: number;
  name?: string | null;
  crop_url?: string | null;
  photos_count?: number | null;
  is_hidden?: boolean | null;
};

export type EventPeopleListResponse = {
  data?: { items?: EventPersonApiItem[] | null } | null;
  status: boolean;
  errors?: unknown;
  error?: string | null;
};

export type EventPersonResponse = {
  data?: EventPersonApiItem | null;
  status: boolean;
  errors?: unknown;
  error?: string | null;
};

/** PATCH /api/events/:id/people/:personId */
export type EventPersonPatchBody = {
  name?: string;
  is_hidden?: boolean;
};

/** POST /api/events/:id/people/:personId/merge */
export type EventPersonMergeBody = {
  into_person_id: number;
};
