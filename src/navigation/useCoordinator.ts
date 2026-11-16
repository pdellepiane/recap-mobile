import { resolveAppActionPath } from './resolveAppActionPath';
import { routePaths } from './routes';
import { resetCreateEventDraft } from '@/src/features/create-event/data/createEventDraft';
import { EventDetailTab } from '@/src/navigation/eventDetailTabs';
import { CommonActions } from '@react-navigation/native';
import { useNavigation, usePathname, useRouter, type Href } from 'expo-router';
import { useMemo, useRef } from 'react';

type NavigationLike = {
  dispatch: (action: ReturnType<typeof CommonActions.reset>) => void;
  getParent?: () => NavigationLike | undefined;
  getState?: () => { routeNames?: string[] } | undefined;
};

/** Walks parents until a stack that already lists every `routeName`. */
function navigationWithRouteNames(
  navigation: NavigationLike,
  routeNames: readonly string[],
): NavigationLike | null {
  let current: NavigationLike | undefined = navigation;
  while (current) {
    const names = current.getState?.()?.routeNames ?? [];
    if (routeNames.every((name) => names.includes(name))) {
      return current;
    }
    current = current.getParent?.();
  }
  return null;
}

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
  const navigation = useNavigation();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  return useMemo(() => {
    const openEventDetailOverHome = (eventId: string) => {
      const rootStack = navigationWithRouteNames(navigation as NavigationLike, [
        'home',
        'event/[id]',
      ]);
      if (rootStack) {
        rootStack.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [
              { name: 'home' },
              {
                name: 'event/[id]',
                params: { id: eventId },
                // Nested `index` reads `id` from its own params, not the layout's.
                state: { routes: [{ name: 'index', params: { id: eventId } }] },
              },
            ],
          }),
        );
        return;
      }
      router.dismissTo(routePaths.home as Href);
      queueMicrotask(() => {
        router.push(routePaths.eventDetail(eventId) as Href);
      });
    };

    return {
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
      /** Presents the event QR scanner modal. */
      goToEventQrScanner: () => {
        router.push(routePaths.eventQrScanner as Href);
      },
      /** Opens the invitation-code screen as a full page. */
      goToJoinEventCode: () => {
        router.push(routePaths.joinEventCode() as Href);
      },
      goToCreateEvent: () => {
        resetCreateEventDraft();
        router.push(routePaths.createEvent as Href);
      },
      /** Upcoming Sin Envolturas events the user can import. */
      goToSinEnvolturasEvents: () => {
        router.push(routePaths.sinEnvolturasEvents as Href);
      },
      /** Leaves the import screen when Sin Envolturas has nothing to import. */
      replaceWithCreateEvent: () => {
        resetCreateEventDraft();
        router.replace(routePaths.createEvent as Href);
      },
      goToCreateEventPlace: () => {
        router.push(routePaths.createEventPlace as Href);
      },
      goToCreateEventCover: () => {
        router.push(routePaths.createEventCover as Href);
      },
      goToCreateEventGuests: () => {
        router.push(routePaths.createEventGuests as Href);
      },
      /** Sample recap stories shown from the create-event guests step. */
      goToCreateEventRecapDemo: () => {
        router.push(routePaths.createEventRecapDemo as Href);
      },
      goToEditEventSchedule: (mode: 'time' | 'details', eventId?: string) => {
        if (eventId) {
          router.push(`${routePaths.eventDetailEdit(eventId)}?mode=${mode}` as Href);
          return;
        }
        router.push(`${routePaths.editEventSchedule}?mode=${mode}` as Href);
      },
      goToCreateEventPlaceFromSchedule: () => {
        router.push(routePaths.editEventPlaceFromSchedule as Href);
      },
      /** Leaves the create-event stack and returns to the home tabs. */
      finishCreateEvent: () => {
        resetCreateEventDraft();
        router.dismissTo(routePaths.home as Href);
      },
      /** Clears create-event, leaves Home underneath, then opens the new event. */
      finishCreateEventAndOpenDetail: (eventId: string) => {
        resetCreateEventDraft();
        openEventDetailOverHome(eventId);
      },
      /**
       * Replaces the import list with the event. Home stays mounted underneath,
       * so Back returns home without remounting the feed or warming recaps.
       */
      closeSinEnvolturasEventsAndOpenDetail: (eventId: string) => {
        router.replace(routePaths.eventDetail(eventId) as Href);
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
      goToEventDetail: (eventId: string, tab?: EventDetailTab) => {
        router.push(routePaths.eventDetail(eventId, tab) as Href);
      },
      goToEventDetailCamera: (eventId: string, title?: string) => {
        router.push(routePaths.eventDetailCamera(eventId, title) as Href);
      },
      goToEventMediaPreview: (eventId: string) => {
        router.push(routePaths.eventMediaPreview(eventId) as Href);
      },
      /** Pops camera + preview modals back to the event detail screen. */
      dismissToEventDetail: (eventId: string) => {
        router.dismissTo(routePaths.eventDetail(eventId) as Href);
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
      /** Manage event co-hosts (modal presentation). */
      goToEventDetailHosts: (eventId: string) => {
        router.push(routePaths.eventDetailHosts(eventId) as Href);
      },
      /** WhatsApp-style stories viewer (when story data is available). */
      goToEventStories: (eventId: string) => {
        router.push(routePaths.eventStories(eventId) as Href);
      },
      /** Recap modal at the root stack — not nested under event detail. */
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
      /** Finished-event quiz results (option shares). */
      goToEventChallengeQuizResults: (
        eventId: string,
        challengeId: string,
        challengeNumber: number,
      ) => {
        router.push(
          routePaths.eventChallengeQuizResults(eventId, challengeId, challengeNumber) as Href,
        );
      },
      /** Guests who picked one finished-event quiz option. */
      goToEventChallengeQuizAnswers: (
        eventId: string,
        challengeId: string,
        optionId: string,
        challengeNumber: number,
      ) => {
        router.push(
          routePaths.eventChallengeQuizAnswers(
            eventId,
            challengeId,
            optionId,
            challengeNumber,
          ) as Href,
        );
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
      /** Finished-event photo challenge grid. */
      goToEventChallengePhotoResults: (
        eventId: string,
        challengeId: string,
        challengeNumber: number,
      ) => {
        router.push(
          routePaths.eventChallengePhotoResults(eventId, challengeId, challengeNumber) as Href,
        );
      },
      /** One photo from a finished-event photo challenge. */
      goToEventChallengePhotoResult: (
        eventId: string,
        challengeId: string,
        mediaId: string,
        challengeNumber: number,
      ) => {
        router.push(
          routePaths.eventChallengePhotoResult(
            eventId,
            challengeId,
            mediaId,
            challengeNumber,
          ) as Href,
        );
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
    };
  }, [navigation, router]);
};
