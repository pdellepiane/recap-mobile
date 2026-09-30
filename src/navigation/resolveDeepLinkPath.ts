/**
 * Maps external links into app route paths.
 *
 * Supported public paths intentionally match backend notification actions:
 * - `recap://event/:eventId` (and `/events/:eventId`)
 * - `recap://event/:eventId/album` | `/ranking` | `/challenges` | `/guests` | `/camera`
 * - `recap://events/:eventId/media` | `/media/:mediaId` | `/challenges/:challengeId`
 * - `recap://join?code=:code` or `recap://join/:code`
 * - `https://recap.sinenvolturas.com/join?code=:code`
 * - `https://apprecap.onelink.me/P3tf/invite?code=:code`
 * - `https://clip.recap.sinenvolturas.com/e/:eventId` | `/e/:eventId/camera`
 */
import {
  isValidInvitationCode,
  normalizeInvitationCode,
  parseInvitationCodeFromUrl,
} from '@/src/features/home/data/invitationCode';

function joinActionPathFromSearch(search: string): string | null {
  const query = search.startsWith('?') ? search.slice(1) : search;
  if (!query) {
    return null;
  }
  const params = new URLSearchParams(query);
  const raw = params.get('code') ?? params.get('invitation_code');
  if (!raw) {
    return null;
  }
  const normalized = normalizeInvitationCode(raw);
  return isValidInvitationCode(normalized) ? `/join?code=${normalized}` : null;
}

function clipEventActionPath(value: string): string | null {
  const trimmed = value.trim();
  const withLeadingSlash = trimmed.startsWith('e/') ? `/${trimmed}` : trimmed;
  if (withLeadingSlash.startsWith('/e/')) {
    const pathname = withLeadingSlash.split('?')[0] ?? '';
    if (/^\/e\/\d+(?:\/.*)?$/.test(pathname)) {
      return withLeadingSlash;
    }
  }

  try {
    const url = new URL(trimmed);
    const pathname = url.pathname || '';
    if (/^\/e\/\d+(?:\/.*)?$/.test(pathname)) {
      return `${pathname}${url.search || ''}`;
    }
  } catch {
    return null;
  }
  return null;
}

export function resolveActionPathFromDeepLink(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    return '';
  }

  const clipPath = clipEventActionPath(trimmed);
  if (clipPath) {
    return clipPath;
  }

  const inviteCodeFromUrl = parseInvitationCodeFromUrl(trimmed);
  if (inviteCodeFromUrl) {
    return `/join?code=${inviteCodeFromUrl}`;
  }

  if (trimmed.startsWith('/')) {
    const queryIndex = trimmed.indexOf('?');
    if (queryIndex >= 0) {
      const joinPath = joinActionPathFromSearch(trimmed.slice(queryIndex));
      if (joinPath) {
        return joinPath;
      }
    }
    return trimmed;
  }

  // Expo Router native-intent may pass custom scheme paths without a leading slash.
  if (
    trimmed.startsWith('event/') ||
    trimmed.startsWith('events/') ||
    trimmed.startsWith('e/') ||
    trimmed.startsWith('join')
  ) {
    return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  }

  try {
    const url = new URL(trimmed);
    const pathname = url.pathname || '';
    const search = url.search || '';

    if (url.protocol === 'recap:') {
      const hostPrefix = url.hostname ? `/${url.hostname}` : '';
      return `${hostPrefix}${pathname}${search}`;
    }

    const joinPath = joinActionPathFromSearch(search);
    if (joinPath) {
      return joinPath;
    }

    return `${pathname}${search}`;
  } catch {
    return trimmed;
  }
}
