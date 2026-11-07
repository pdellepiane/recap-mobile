import type { EventDetailApiResponse } from './eventDetail';

/** POST /api/events/:id/hosts — add a co-host by email and name. */
export type EventHostInvitePostBody = {
  email: string;
  name: string;
};

export type EventHostInviteHost = {
  id?: number;
  user_id?: number;
  name?: string;
  email?: string;
};

/** `added` when the email already has an account; `pending` until one is created. */
export type EventHostInviteData = {
  status?: string;
  email?: string;
  host?: EventHostInviteHost | null;
};

export type EventHostInvitePostResponse = {
  data: EventHostInviteData | null;
  status: boolean;
  errors: unknown;
  error: string | null;
};

export type EventHostDeleteResponse = EventDetailApiResponse;

/** DELETE /api/events/:id/hosts/invitations?email= — remaining pending invites, often empty. */
export type EventHostInvitationsDeleteResponse = {
  data: unknown[] | null;
  status: boolean;
  errors: unknown;
  error: string | null;
};
