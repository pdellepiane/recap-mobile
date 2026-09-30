import { resolveJoinEventCodeAppPath } from './resolveJoinCodeActionPath';
import { routePaths } from './routes';
import { EventDetailTab } from '@/src/navigation/eventDetailTabs';

/**
 * Checks if a path is safe to use as an Expo Router href.
 * Only relative app paths are allowed (no schemes or protocol-relative URLs).
 */
function isSafeAppActionPath(path: string): boolean {
  return path.startsWith('/') && !path.startsWith('//') && !path.includes('://');
}

/**
 * Backend push `action` values are relative (`event/57/album`) without a leading slash.
 * Older deeplinks used `/events/:id/...`. Normalize both before matching.
 */
function normalizeAppActionPath(actionPath: string): string | null {
  const trimmed = actionPath.trim();
  if (!trimmed || trimmed.includes('://') || trimmed.startsWith('//')) {
    return null;
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

/**
 * Default `action` path for a notification type when the payload omits `action`.
 * Matches backend push destinations (`event/:id/...`).
 */
export function defaultActionPathForNotificationType(type: string, eventId: string): string | null {
  const id = eventId.trim();
  if (!id) {
    return null;
  }

  switch (type) {
    case 'media_uploaded':
    case 'media_liked':
    case 'event_recap_active':
      return `event/${id}/album`;
    case 'challenge_added':
    case 'challenge_answered':
    case 'challenge_reminder':
    case 'challenge_deadline':
      return `event/${id}/challenges`;
    case 'new_guest_registered':
      return `event/${id}/guests`;
    case 'ranking_position_changed':
      return `event/${id}/ranking`;
    case 'event_started':
    case 'event_starting_soon':
    case 'event_datetime_changed':
    case 'attendance_confirmed':
      return `event/${id}`;
    default:
      return null;
  }
}

function splitPathAndQuery(path: string): { pathname: string; searchParams: URLSearchParams } {
  const queryIndex = path.indexOf('?');
  if (queryIndex < 0) {
    return { pathname: path, searchParams: new URLSearchParams() };
  }
  return {
    pathname: path.slice(0, queryIndex),
    searchParams: new URLSearchParams(path.slice(queryIndex + 1)),
  };
}

function resolveEventSubPath(
  eventId: string,
  subPath: string,
  searchParams: URLSearchParams,
): string | null {
  if (!subPath) {
    return routePaths.eventDetail(eventId);
  }

  if (subPath === 'camera') {
    const title = searchParams.get('title')?.trim() || undefined;
    return routePaths.eventDetailCamera(eventId, title);
  }

  if (subPath === 'ranking') {
    return routePaths.eventDetail(eventId, EventDetailTab.Ranking);
  }

  if (subPath === 'album' || subPath === 'media') {
    return routePaths.eventDetail(eventId, EventDetailTab.Album);
  }

  if (subPath === 'challenges') {
    return routePaths.eventDetail(eventId, EventDetailTab.Challenges);
  }

  if (subPath === 'guests' || subPath === 'participants') {
    return routePaths.eventDetailParticipants(eventId);
  }

  if (subPath === 'recap') {
    return routePaths.eventRecap(eventId);
  }

  const mediaItemMatch = subPath.match(/^(?:media|album)\/(\d+)$/);
  if (mediaItemMatch) {
    return routePaths.eventDetailOpenAlbumPhoto(eventId, mediaItemMatch[1]);
  }

  const challengeItemMatch = subPath.match(/^challenges\/(\d+)$/);
  if (challengeItemMatch) {
    return routePaths.eventDetailOpenChallenge(eventId, challengeItemMatch[1]);
  }

  return null;
}

/**
 * Maps notification `action` paths from API / push payloads to Expo Router hrefs.
 *
 * Current backend push actions:
 * - `event/:eventId` — event_started, event_starting_soon, event_datetime_changed
 * - `event/:eventId/camera` — Live Activity camera CTA
 * - `event/:eventId/album` — media_uploaded, media_liked, event_recap_active
 * - `event/:eventId/challenges` — challenge_added, challenge_answered, challenge_reminder
 * - `event/:eventId/guests` — new_guest_registered
 * - `event/:eventId/ranking` — ranking_position_changed
 *
 * Legacy deeplink / AppsFlyer paths (still supported):
 * - `/events/:eventId`
 * - `/events/:eventId/ranking`
 * - `/events/:eventId/media`
 * - `/events/:eventId/media/:mediaId`
 * - `/events/:eventId/challenges/:challengeId`
 * - `/join?code=:code` or `/join/:code`
 * - `/e/:eventId` | `/e/:eventId/camera` — App Clip invocation / Live Activity
 */
export function resolveAppActionPath(actionPath: string): string | null {
  const path = normalizeAppActionPath(actionPath);
  if (!path || !isSafeAppActionPath(path)) {
    return null;
  }

  const joinPath = resolveJoinEventCodeAppPath(path);
  if (joinPath) {
    return joinPath;
  }

  const { pathname, searchParams } = splitPathAndQuery(path);

  const eventsMatch = pathname.match(/^\/events?\/(\d+)(?:\/(.*))?$/);
  if (eventsMatch) {
    const eventId = eventsMatch[1];
    const subPath = eventsMatch[2]?.replace(/\/$/, '') ?? '';
    return resolveEventSubPath(eventId, subPath, searchParams);
  }

  const clipEventMatch = pathname.match(/^\/e\/(\d+)(?:\/(.*))?$/);
  if (!clipEventMatch) {
    return null;
  }

  const eventId = clipEventMatch[1];
  const subPath = clipEventMatch[2]?.replace(/\/$/, '') ?? '';
  return resolveEventSubPath(eventId, subPath, searchParams);
}
