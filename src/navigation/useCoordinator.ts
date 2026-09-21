import { resolveAppActionPath } from './resolveAppActionPath';
import { routePaths } from './routes';
import { EventDetailTab } from '@/src/navigation/eventDetailTabs';
import { usePathname, useRouter, type Href } from 'expo-router';
import { useMemo, useRef } from 'react';

function hrefPathname(href: string): string {
  const withoutQuery = href.split('?')[0] ?? href;
  return withoutQuery.replace(/\/+$/, '') || '/';
}

/**
 * Central navigation helpers built from {@link routePaths}. The returned object is
 * memoized on `router` so methods keep stable references (safe for `useEffect` deps).
 */
export const useCoordinator = () => {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  return useMemo(
    () => ({
      goToOnboarding: () => {
        router.replace(routePaths.onboarding as Href);
      },
      goToLogin: () => {
        router.push(routePaths.login as Href);
      },
      goToVerifyCode: (email: string) => {
        router.push(
          `${routePaths.verifyCode}?email=${encodeURIComponent(email)}&sentAt=${Date.now()}` as Href,
        );
      },
      goToHome: () => {
        router.replace(routePaths.home as Href);
      },
      /** Presents the home QR scanner modal. */
      goToHomeQrScanner: () => {
        router.push(routePaths.qrScanner as Href);
      },
      /** Presents the invitation-code entry modal. */
      goToJoinEventCode: () => {
        router.push(routePaths.joinEventCode() as Href);
      },
      /** Replaces QR scanner modal with invitation-code entry. */
      goToJoinEventCodeFromQrScanner: () => {
        router.replace(routePaths.joinEventCode() as Href);
      },
      /** Opens the profile tab under the Home stack (avoids stacking `/profile` separately). */
      goToProfile: () => {
        router.navigate(routePaths.profile as Href);
      },
      /** Pops back to Home and selects the profile tab (e.g. leaving event detail without push). */
      goToProfileTab: () => {
        router.dismissTo(routePaths.profile as Href);
      },
      goToProfileEdit: () => {
        router.push(routePaths.profileEdit as Href);
      },
      /** Presents an in-app browser as a root modal for a trusted HTTPS URL. */
      goToHomeWeb: (url: string) => {
        router.push(routePaths.homeWeb(url) as Href);
      },
      goToEventDetail: (eventId: string, tab?: EventDetailTab) => {
        router.push(routePaths.eventDetail(eventId, tab) as Href);
      },
      goToEventDetailCamera: (eventId: string, title?: string) => {
        router.push(routePaths.eventDetailCamera(eventId, title) as Href);
      },
      /** Switches detail tab while keeping the completed challenge in the query string. */
      goToEventDetailTabWithCompletedChallenge: (
        eventId: string,
        tab: EventDetailTab,
        completedChallengeId: string,
        points: number,
      ) => {
        router.replace(
          routePaths.eventDetailTabWithCompletedChallenge(
            eventId,
            tab,
            completedChallengeId,
            points,
          ) as Href,
        );
      },
      /** Opens the embedded Google Maps screen for the event venue. */
      goToEventMap: (eventId: string, location: string) => {
        const qs = new URLSearchParams({ q: location }).toString();
        router.push(`${routePaths.eventMap(eventId)}?${qs}` as Href);
      },
      /** Host guest list + public-list toggle (modal presentation). */
      goToEventDetailParticipants: (eventId: string) => {
        router.push(routePaths.eventDetailParticipants(eventId) as Href);
      },
      /** WhatsApp-style stories viewer (when story data is available). */
      goToEventStories: (eventId: string) => {
        router.push(routePaths.eventStories(eventId) as Href);
      },
      /** Recap modal — stack fade is short; chrome fade-in lives in the viewer. */
      goToEventRecap: (eventId: string) => {
        router.push(routePaths.eventRecap(eventId) as Href);
      },
      /** Event detail (album tab) then photo modal — push/deeplink `event/:id/album` or `/events/:id/media/:mediaId`. */
      goToEventDetailOpenAlbumPhoto: (eventId: string, mediaId: string) => {
        router.push(routePaths.eventDetailOpenAlbumPhoto(eventId, mediaId) as Href);
      },
      /** Album photo modal when event detail is already open. */
      goToEventAlbumPhotoModal: (eventId: string, mediaId: string) => {
        router.push(routePaths.eventDetailAlbumPhotoModal(eventId, mediaId) as Href);
      },
      /** Opens a trivia-style challenge (question + options). */
      goToEventChallengeQuiz: (eventId: string, challengeId: string, challengeNumber: number) => {
        router.push(routePaths.eventChallengeQuiz(eventId, challengeId, challengeNumber) as Href);
      },

      /** Host flow to create a new quiz challenge (question + answers). */
      goToEventChallengeQuizCreate: (eventId: string) => {
        router.push(routePaths.eventChallengeQuizCreate(eventId) as Href);
      },
      goToEventChallengeQuizCreateQuestion: (eventId: string, questionId: string) => {
        router.push(routePaths.eventChallengeQuizCreateQuestion(eventId, questionId) as Href);
      },
      /** Host edits an existing quiz challenge (creator only; opens question options screen). */
      goToEventChallengeQuizEdit: (eventId: string, remoteChallengeId: string) => {
        const questionId = `edit-${remoteChallengeId}`;
        router.push(
          routePaths.eventChallengeQuizCreateQuestion(
            eventId,
            questionId,
            remoteChallengeId,
          ) as Href,
        );
      },
      /** Host flow to create new photo challenges (prompts + suggestions). */
      goToEventChallengePhotoCreate: (eventId: string) => {
        router.push(routePaths.eventChallengePhotoCreate(eventId) as Href);
      },
      /** Host edits an existing photo challenge (opens preview screen). */
      goToEventChallengePhotoEdit: (
        eventId: string,
        remoteChallengeId: string,
        challengeNumber: number,
      ) => {
        const challengeId = `edit-${remoteChallengeId}`;
        router.push(
          routePaths.eventChallengePhotoEditChallenge(
            eventId,
            challengeId,
            remoteChallengeId,
            challengeNumber,
          ) as Href,
        );
      },
      /** Photo challenge: intro screen with instructions and button to open the camera. */
      goToEventChallengePhoto: (eventId: string, challengeId: string, challengeNumber: number) => {
        router.push(routePaths.eventChallengePhoto(eventId, challengeId, challengeNumber) as Href);
      },
      /** Full-screen camera for the photo challenge (preview + shutter). */
      goToEventChallengePhotoCamera: (
        eventId: string,
        challengeId: string,
        challengeNumber: number,
      ) => {
        router.push(
          routePaths.eventChallengePhotoCamera(eventId, challengeId, challengeNumber) as Href,
        );
      },
      /** “Challenge completed” screen after publishing the photo (confetti + summary). */
      goToEventChallengePhotoCompleted: (
        eventId: string,
        challengeId: string,
        challengeNumber: number,
        points: number,
      ) => {
        router.replace(
          routePaths.eventChallengePhotoCompleted(
            eventId,
            challengeId,
            challengeNumber,
            points,
          ) as Href,
        );
      },
      /** “Challenge completed” screen after finishing a quiz challenge. */
      goToEventChallengeQuizCompleted: (
        eventId: string,
        challengeId: string,
        challengeNumber: number,
        points: number,
      ) => {
        router.replace(
          routePaths.eventChallengeQuizCompleted(
            eventId,
            challengeId,
            challengeNumber,
            points,
          ) as Href,
        );
      },
      goBack: () => {
        router.back();
      },
      /** Back when possible; otherwise home (e.g. cold-start deep link to a missing screen). */
      goBackOrHome: () => {
        if (router.canGoBack()) {
          router.back();
          return;
        }
        router.replace(routePaths.home as Href);
      },
      /** Redirect to a resolved path from a push notification or deeplink action path. */
      goToPushRedirect: (actionPath: string) => {
        const appActionPath = resolveAppActionPath(actionPath);

        if (!appActionPath) {
          router.push(routePaths.notFound as Href);
          return;
        }
        const samePath = hrefPathname(pathnameRef.current) === hrefPathname(appActionPath);
        // Same event screen with a tab/query (album, challenges, ranking) must still navigate.
        if (samePath && !appActionPath.includes('?')) {
          return;
        }
        router.push(appActionPath as Href);
      },
      goToNotFound: () => {
        router.push(routePaths.notFound as Href);
      },
    }),

    [router],
  );
};
