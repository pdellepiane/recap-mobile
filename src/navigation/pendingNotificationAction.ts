/** Queued notification/deeplink action path for cold-start navigation after bootstrap. */

let pendingAction: string | null = null;
const listeners = new Set<() => void>();

function notifyPendingListeners() {
  for (const listener of listeners) {
    listener();
  }
}

/** Subscribe to pending action queue updates (push, AppsFlyer, custom scheme). */
export function subscribePendingNotificationAction(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Queue an `action` path from a push tap, AppsFlyer link, or initial deeplink. */
export function enqueueNotificationAction(actionPath: string): boolean {
  if (!actionPath) {
    return false;
  }
  pendingAction = actionPath;
  notifyPendingListeners();
  return true;
}

/** Get the pending notification action without removing it from the queue. */
export function peekPendingNotificationAction(): string | null {
  return pendingAction;
}

/** Remove and return the pending notification action from the queue. */
export function takePendingNotificationAction(): string | null {
  const action = pendingAction;
  pendingAction = null;
  return action;
}
