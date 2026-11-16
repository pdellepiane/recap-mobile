/** Unauthenticated App Clip invite flow. Token from `start` is used as Bearer on Recap event APIs. */
export const clipPaths = {
  /** GET /api/clip/event/:invitationCode */
  event: (invitationCode: string) => `api/clip/event/${encodeURIComponent(invitationCode)}`,
  /** POST /api/clip/start */
  /** POST /api/clip/start — App Clip only (guest JWT). */
  start: 'api/clip/start',
  /** POST /api/clip/merge — full Recap app only, after the user is authenticated. Never called from the App Clip. */
  merge: 'api/clip/merge',
} as const;

export const authUserPaths = {
  requestLoginCode: 'api/auth/request-login-code',
  loginCode: 'api/auth/login-code',
  logout: 'api/auth/logout',
} as const;

/** Authenticated user profile (Bearer). */
export const userPaths = {
  /** DELETE /api/user — permanently delete the authenticated account. */
  root: 'api/user',
  me: 'api/user/me',
  profile: 'api/user/profile',
  avatar: 'api/user/avatar',
  pushToken: 'api/user/push-token',
  notifications: 'api/user/notifications',
  notificationRead: (id: string | number) =>
    `api/user/notifications/${encodeURIComponent(String(id))}/read`,
} as const;

export const homePaths = {
  hostEvents: 'api/home/host-events',
  guestEvents: 'api/home/guest-events',
  banners: 'api/home/banners',
} as const;

export const eventPaths = {
  /** POST /api/events — create an in-app event (Bearer). */
  create: 'api/events',
  /** GET or PATCH /api/events/:id — full event payload (detail / host update). */
  detail: (id: string | number) => `api/events/${encodeURIComponent(String(id))}`,
  /** GET /api/events/:id/ranking — guest points leaderboard. */
  ranking: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/ranking`,
  /** GET /api/events/:id/challenges — event challenges for guests. */
  challenges: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/challenges`,
  /** PUT/DELETE /api/events/:id/challenges/:challengeId — update or delete challenge (host creator). */
  challenge: (eventId: string | number, challengeId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/challenges/${encodeURIComponent(String(challengeId))}`,
  /** POST /api/events/:id/challenges/:challengeId/answers — guest challenge submission. */
  challengeAnswers: (eventId: string | number, challengeId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/challenges/${encodeURIComponent(String(challengeId))}/answers`,
  /** GET /api/events/:id/challenges/:challengeId/results — votes, percentages, and who answered. */
  challengeResults: (eventId: string | number, challengeId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/challenges/${encodeURIComponent(String(challengeId))}/results`,
  /** GET /api/events/:id/challenges/pending — whether the user has incomplete challenges (Bearer). */
  challengesPending: (id: string | number) =>
    `api/events/${encodeURIComponent(String(id))}/challenges/pending`,
  /** POST /api/events/:id/reactions — send a reaction (Bearer). */
  reactions: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/reactions`,
  /** GET /api/events/:id/media — album / gallery items (Bearer). */
  media: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/media`,
  /**
   * GET /api/events/:id/media/:mediaId — single album item (Bearer).
   * DELETE — soft-delete (`deleted_at`); hosts any media, guests only their own (Bearer).
   */
  mediaItem: (eventId: string | number, mediaId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/media/${encodeURIComponent(String(mediaId))}`,
  /** POST /api/events/:id/media/:mediaId/likes — toggle/record like (Bearer). */
  mediaLike: (eventId: string | number, mediaId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/media/${encodeURIComponent(String(mediaId))}/likes`,
  /**
   * POST /api/events/:id/media/batch — several photos/videos in one multipart request (`files[]`).
   * Partial success (200 with one item per file). 404 while the feature is off: fall back to POST /media.
   */
  mediaBatch: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/media/batch`,
  /** POST /api/events/:id/media/search — selfie face search (Bearer, multipart). */
  mediaSearch: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/media/search`,
  /** POST /api/events/:id/photos/export — host requests a zip download link by email (Bearer). */
  photosExport: (id: string | number) =>
    `api/events/${encodeURIComponent(String(id))}/photos/export`,
  /** GET /api/events/:id/people — album people, most photographed first (Bearer). */
  people: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/people`,
  /** PATCH /api/events/:id/people/:personId — host rename and/or hide (Bearer). */
  person: (eventId: string | number, personId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/people/${encodeURIComponent(String(personId))}`,
  /** GET /api/events/:id/people/:personId/media — photos of one person (Bearer). */
  personMedia: (eventId: string | number, personId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/people/${encodeURIComponent(String(personId))}/media`,
  /** POST /api/events/:id/people/:personId/merge — host merges this person into another (Bearer). */
  personMerge: (eventId: string | number, personId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/people/${encodeURIComponent(String(personId))}/merge`,
  /** GET /api/events/:id/recap — grouped recap stories (Bearer). */
  recap: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/recap`,
  /** PATCH /api/events/:id/recap/settings — host section visibility for guests (Bearer). */
  recapSettings: (id: string | number) =>
    `api/events/${encodeURIComponent(String(id))}/recap/settings`,
  /** PATCH /api/events/:id/settings — event settings (Bearer). */
  settings: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/settings`,
  /** POST /api/events/:id/hosts — invite a co-host by email (Bearer). */
  hosts: (id: string | number) => `api/events/${encodeURIComponent(String(id))}/hosts`,
  /**
   * DELETE /api/events/:id/hosts/:hostId — remove a confirmed host (Bearer).
   * `hostId` is the hosts-row id from POST /hosts and event detail `hosts[].id`
   * (not `user_id`). Owner / last host cannot be removed (API-enforced).
   */
  host: (eventId: string | number, hostId: string | number) =>
    `api/events/${encodeURIComponent(String(eventId))}/hosts/${encodeURIComponent(String(hostId))}`,
  /**
   * DELETE /api/events/:id/hosts/invitations?email= — cancel a pending invite (Bearer).
   * For emails without a Recap account (POST /hosts → pending). Query `email` required.
   */
  hostInvitations: (eventId: string | number, email: string) =>
    `api/events/${encodeURIComponent(String(eventId))}/hosts/invitations?email=${encodeURIComponent(email)}`,
  /** POST /api/events/join — join event via invitation code (Bearer). */
  join: 'api/events/join',
  /** GET /api/event-challenge-suggestions/questions — suggested quiz questions (Bearer). */
  challengeQuestionSuggestions: 'api/event-challenge-suggestions/questions',
  /** GET /api/event-challenge-suggestions/photos — suggested photo challenges (Bearer). */
  challengePhotoSuggestions: 'api/event-challenge-suggestions/photos',
} as const;

export const integrationPaths = {
  /** GET /api/integrations/sinenvolturas/events — upcoming host events (Bearer). */
  sinEnvolturasEvents: 'api/integrations/sinenvolturas/events',
  /** POST /api/integrations/sinenvolturas/events/:id/import — copy one event into Recap (Bearer). */
  sinEnvolturasEventImport: (id: string | number) =>
    `api/integrations/sinenvolturas/events/${encodeURIComponent(String(id))}/import`,
} as const;
