import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { isValidInvitationCode } from '@/src/features/home/data/invitationCode';
import { attemptJoinEventByInvitationCode } from '@/src/features/home/presentation/utils/joinEventInvitationFeedback';
import { useTranslation } from '@/src/i18n';
import {
  enqueueNotificationAction,
  peekPendingNotificationAction,
  subscribePendingNotificationAction,
  takePendingNotificationAction,
} from '@/src/navigation/pendingNotificationAction';
import { parseJoinCodeFromActionPath } from '@/src/navigation/resolveJoinCodeActionPath';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useSegments } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { InteractionManager } from 'react-native';

/**
 * Queues push / AppsFlyer / cold-start deeplink actions and navigates after auth + home bootstrap.
 */
export function usePendingAppActionNavigation() {
  const { isReady, session } = useAuth();
  const { t } = useTranslation();
  const segments = useSegments();
  const { goToPushRedirect, goToEventDetail } = useCoordinator();
  const [pendingTick, setPendingTick] = useState(0);

  useEffect(() => subscribePendingNotificationAction(() => setPendingTick((tick) => tick + 1)), []);

  const enqueueAction = useCallback((actionPath: string) => {
    enqueueNotificationAction(actionPath);
  }, []);

  useEffect(() => {
    if (!isReady || !session) {
      return undefined;
    }
    if (!peekPendingNotificationAction()) {
      return undefined;
    }

    const root = segments[0];
    if (root === undefined) {
      return undefined;
    }
    // Let `app/index` redirect to home finish before pushing the target screen.
    if (root !== 'home' && root !== 'event' && root !== 'not-found') {
      return undefined;
    }

    const task = InteractionManager.runAfterInteractions(() => {
      const action = takePendingNotificationAction();
      if (!action) {
        return;
      }

      const joinCode = parseJoinCodeFromActionPath(action);
      if (joinCode && isValidInvitationCode(joinCode)) {
        void (async () => {
          const eventId = await attemptJoinEventByInvitationCode(joinCode, t);
          if (eventId) {
            goToEventDetail(eventId);
          }
        })();
        return;
      }

      goToPushRedirect(action);
    });

    return () => task.cancel();
  }, [goToEventDetail, goToPushRedirect, isReady, pendingTick, segments, session, t]);

  return { enqueueAction };
}
