/** Queued notification/deeplink action path for cold-start navigation after bootstrap. */

const RECENT_ACTION_TTL_MS = 2500;

let pendingAction: string | null = null;
let lastHandledAction: string | null = null;
let lastHandledAt = 0;
const listeners = new Set<() => void>();

function notifyPendingListeners() {
  for (const listener of listeners) {
    listener();
  }
}

function isRecentlyHandledAppAction(actionPath: string): boolean {
  if (lastHandledAction !== actionPath) {
    return false;
  }
  return Date.now() - lastHandledAt < RECENT_ACTION_TTL_MS;
}

function rememberHandledAppAction(actionPath: string) {
  lastHandledAction = actionPath;
  lastHandledAt = Date.now();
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
  if (pendingAction === actionPath) {
    return true;
  }
  if (isRecentlyHandledAppAction(actionPath)) {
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
  if (action) {
    rememberHandledAppAction(action);
  }
  return action;
}
