import { EventDetailTab } from './eventDetailTabs';

export const routePaths = {
  onboarding: '/onboarding',
  login: '/login',
  verifyCode: '/verify-code',
  home: '/home',
  joinEventCode: (code?: string) =>
    code?.trim()
      ? `/join-event-code?code=${encodeURIComponent(code.trim().toUpperCase())}`
      : '/join-event-code',
  eventQrScanner: '/event-qr-scanner',
  createEvent: '/create-event',
  sinEnvolturasEvents: '/sin-envolturas-events',
  createEventPlace: '/create-event/place',
  createEventCover: '/create-event/cover',
  createEventGuests: '/create-event/guests',
  createEventRecapDemo: '/create-event-recap-demo',
  editEventSchedule: '/create-event/edit',
  editEventPlaceFromSchedule: '/create-event/place?from=edit',
  notFound: '/not-found',
  profile: '/home/profile',
  profileEdit: '/home/profile/edit',
  /** In-app WebView modal; `url` must be a full `https` URL (encoded). */
  eventDetail: (eventId: string, tab?: EventDetailTab) =>
    tab ? `/event/${eventId}?tab=${encodeURIComponent(tab)}` : `/event/${eventId}`,
  eventDetailEdit: (eventId: string) => `/event/${eventId}/edit`,
  eventDetailOpenChallenge: (eventId: string, challengeId: string) =>
    `/event/${eventId}?tab=${encodeURIComponent(EventDetailTab.Challenges)}&openChallengeId=${encodeURIComponent(challengeId)}`,
  /** Album upload preview: picked photos/videos strip + video trim. */
  eventMediaPreview: (eventId: string) => `/event/${eventId}/media-preview`,
  eventDetailCamera: (eventId: string, title?: string) =>
    title?.trim()
      ? `/event/${eventId}/camera?title=${encodeURIComponent(title)}`
      : `/event/${eventId}/camera`,
  eventDetailChallengesCompleted: (eventId: string, completedChallengeId: string, points: number) =>
    `/event/${eventId}?tab=challenges&completedChallengeId=${encodeURIComponent(completedChallengeId)}&points=${encodeURIComponent(String(points))}`,
  eventDetailTabWithCompletedChallenge: (
    eventId: string,
    tab: EventDetailTab,
    completedChallengeId: string,
    points: number,
  ) =>
    `/event/${eventId}?tab=${encodeURIComponent(tab)}&completedChallengeId=${encodeURIComponent(completedChallengeId)}&points=${encodeURIComponent(String(points))}`,
  eventMap: (eventId: string) => `/event/${eventId}/map`,
  eventDetailParticipants: (eventId: string) => `/event/${eventId}/participants`,
  eventDetailHosts: (eventId: string) => `/event/${eventId}/hosts`,
  eventStories: (eventId: string) => `/event/${eventId}/stories`,
  eventRecap: (eventId: string) => `/recap/${eventId}`,
  eventDetailOpenAlbumPhoto: (eventId: string, mediaId: string) =>
    `/event/${eventId}?tab=${encodeURIComponent(EventDetailTab.Album)}&openAlbumPhotoId=${encodeURIComponent(mediaId)}`,
  eventDetailAlbumPhotoModal: (eventId: string, mediaId: string) =>
    `/event/${eventId}/album-photo?mediaId=${encodeURIComponent(mediaId)}`,
  eventChallengeQuiz: (eventId: string, challengeId: string, challengeNumber: number) =>
    `/event/${eventId}/challenge-quiz?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`,
  eventChallengeQuizResults: (eventId: string, challengeId: string, challengeNumber: number) =>
    `/event/${eventId}/challenge-quiz-results?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`,
  eventChallengeQuizAnswers: (
    eventId: string,
    challengeId: string,
    optionId: string,
    challengeNumber: number,
  ) =>
    `/event/${eventId}/challenge-quiz-answers?challengeId=${encodeURIComponent(challengeId)}&optionId=${encodeURIComponent(optionId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`,
  eventChallengeQuizCompleted: (
    eventId: string,
    challengeId: string,
    challengeNumber: number,
    points: number,
  ) =>
    `/event/${eventId}/challenge-quiz-completed?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}&points=${encodeURIComponent(String(points))}`,
  eventChallengeQuizCreate: (eventId: string) => `/event/${eventId}/challenge-quiz-create`,
  eventChallengeQuizCreateQuestion: (
    eventId: string,
    questionId: string,
    remoteChallengeId?: string,
  ) => {
    const base = `/event/${eventId}/challenge-quiz-create/question?questionId=${encodeURIComponent(questionId)}`;
    return remoteChallengeId
      ? `${base}&challengeId=${encodeURIComponent(remoteChallengeId)}`
      : base;
  },
  eventChallengePhotoCreate: (eventId: string) => `/event/${eventId}/challenge-photo-create`,
  eventChallengePhotoEditChallenge: (
    eventId: string,
    challengeId: string,
    remoteChallengeId?: string,
    challengeNumber?: number,
  ) => {
    const base = `/event/${eventId}/challenge-photo-create/challenge?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`;
    return remoteChallengeId
      ? `${base}&remoteChallengeId=${encodeURIComponent(remoteChallengeId)}`
      : base;
  },
  eventChallengePhoto: (eventId: string, challengeId: string, challengeNumber: number) =>
    `/event/${eventId}/challenge-photo?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`,
  eventChallengePhotoResults: (eventId: string, challengeId: string, challengeNumber: number) =>
    `/event/${eventId}/challenge-photo-results?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`,
  eventChallengePhotoResult: (
    eventId: string,
    challengeId: string,
    mediaId: string,
    challengeNumber: number,
  ) =>
    `/event/${eventId}/challenge-photo-result?challengeId=${encodeURIComponent(challengeId)}&mediaId=${encodeURIComponent(mediaId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`,
  eventChallengePhotoCamera: (eventId: string, challengeId: string, challengeNumber: number) =>
    `/event/${eventId}/challenge-photo-camera?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}`,
  eventChallengePhotoCompleted: (
    eventId: string,
    challengeId: string,
    challengeNumber: number,
    points: number,
  ) =>
    `/event/${eventId}/challenge-photo-completed?challengeId=${encodeURIComponent(challengeId)}&challengeNumber=${encodeURIComponent(String(challengeNumber))}&points=${encodeURIComponent(String(points))}`,
} as const;

export const routeNames = {
  onboarding: 'Onboarding',
  login: 'Login',
  verifyCode: 'VerifyCode',
  home: 'Home',
  eventDetail: 'EventDetail',
  profile: 'Profile',
} as const;
