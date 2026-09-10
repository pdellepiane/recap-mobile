import { usePushNotifications } from './hooks/usePushNotifications';
import { enqueueNotificationAction } from '@/src/navigation/pendingNotificationAction';
import { defaultActionPathForNotificationType } from '@/src/navigation/resolveAppActionPath';
import type { NotificationResponse } from 'expo-notifications';
import { useCallback } from 'react';

function readPushString(data: Record<string, unknown>, key: string): string | null {
  const value = data[key];
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return String(value);
  }
  return null;
}

/** Reads `action`, or builds it from `type` + `event_id` when the payload omits the path. */
function actionPathFromPushData(data: Record<string, unknown> | undefined): string | null {
  if (!data) {
    return null;
  }
  const action = readPushString(data, 'action');
  if (action) {
    return action;
  }
  const type = readPushString(data, 'type');
  const eventId = readPushString(data, 'event_id');
  if (!type || !eventId) {
    return null;
  }
  return defaultActionPathForNotificationType(type, eventId);
}

/**
 * Headless push notification registration — mount under {@link AuthProvider}.
 * Queues notification actions on tap; {@link PendingAppActionSync} navigates after bootstrap.
 */
export function PushNotificationSync() {
  /** Queue the notification action path from a push tap or initial deeplink. */
  const onNotificationResponse = useCallback((response: NotificationResponse) => {
    const data = response.notification.request.content.data as Record<string, unknown> | undefined;
    const actionPath = actionPathFromPushData(data);

    if (actionPath) {
      enqueueNotificationAction(actionPath);
    }
  }, []);

  usePushNotifications({ onNotificationResponse });

  return null;
}
