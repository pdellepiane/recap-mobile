import { usePushNotifications } from './hooks/usePushNotifications';
import { usePendingAppActionNavigation } from '@/src/navigation/usePendingAppActionNavigation';
import type { NotificationResponse } from 'expo-notifications';
import { useCallback } from 'react';

/**
 * Headless push notification registration — mount under {@link AuthProvider}.
 * Queues notification actions on tap and navigates after cold-start bootstrap (auth + home redirect).
 */
export function PushNotificationSync() {
  const { enqueueAction } = usePendingAppActionNavigation();

  /** Queue the notification action path from a push tap or initial deeplink. */
  const onNotificationResponse = useCallback(
    (response: NotificationResponse) => {
      const data = response.notification.request.content.data;
      const actionPath = data.action as string;

      if (actionPath) {
        enqueueAction(actionPath);
      }
    },
    [enqueueAction],
  );

  usePushNotifications({ onNotificationResponse });

  return null;
}
