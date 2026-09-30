import { enqueueNotificationAction } from '@/src/navigation/pendingNotificationAction';
import { resolveAppActionPath } from '@/src/navigation/resolveAppActionPath';
import { resolveActionPathFromDeepLink } from '@/src/navigation/resolveDeepLinkPath';
import { routePaths } from '@/src/navigation/routes';

type RedirectSystemPathOptions = {
  path: string;
  initial: boolean;
};

/**
 * Rewrites external native links before Expo Router resolves them.
 *
 * Expo Router calls this twice for a cold-start link: `getInitialURL` (`initial: true`)
 * and the Linking `url` event (`initial: false`). Returning the event screen from the
 * second call would open it on top of the queued navigation.
 *
 * All known actions are enqueued; {@link usePendingAppActionNavigation} is the only
 * navigator. The `url` event returns an empty path so Expo Router does not also push.
 *
 * Examples:
 * - initial `recap://events/1/media/42` -> `/home`, then Event Detail from the queue.
 * - foreground `recap://events/1/media/42` -> queue only (no Expo Router push).
 */
export function redirectSystemPath({ path, initial }: RedirectSystemPathOptions): string {
  const actionPath = resolveActionPathFromDeepLink(path);
  const appActionPath = resolveAppActionPath(actionPath);

  // If the resolved path is not found, return the not found path.
  if (!appActionPath) {
    const isKnownMissing =
      actionPath.startsWith('/events/') ||
      actionPath.startsWith('/event/') ||
      actionPath.startsWith('/e/') ||
      actionPath.startsWith('events/') ||
      actionPath.startsWith('event/') ||
      actionPath.startsWith('e/') ||
      actionPath.startsWith('/join') ||
      actionPath.startsWith('join');
    return isKnownMissing ? routePaths.notFound : path;
  }

  enqueueNotificationAction(actionPath);

  if (initial) {
    /*
     * Land on Home first so Event Detail is not the root screen (keeps back/swipe
     * navigation). The pending-action hook pushes the target once auth is ready.
     */
    return routePaths.home;
  }

  // Skip Expo Router for the Linking `url` event; the queue already owns this action.
  return '';
}
