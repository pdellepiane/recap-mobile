import { usePushNotifications } from './hooks/usePushNotifications';
import { enqueueNotificationAction } from '@/src/navigation/pendingNotificationAction';
import type { NotificationResponse } from 'expo-notifications';
import { useCallback } from 'react';

/**
 * Headless push notification registration — mount under {@link AuthProvider}.
 * Queues notification actions on tap; {@link PendingAppActionSync} navigates after bootstrap.
 */
export function PushNotificationSync() {
  /** Queue the notification action path from a push tap or initial deeplink. */
  const onNotificationResponse = useCallback((response: NotificationResponse) => {
    const data = response.notification.request.content.data;
    const actionPath = data.action as string;

    if (actionPath) {
      enqueueNotificationAction(actionPath);
    }
  }, []);

  usePushNotifications({ onNotificationResponse });

  return null;
}
