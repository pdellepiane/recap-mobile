import {
  isValidInvitationCode,
  normalizeInvitationCode,
} from '@/src/features/home/data/invitationCode';
import { resolveAppActionPath } from '@/src/navigation/resolveAppActionPath';
import { resolveActionPathFromDeepLink } from '@/src/navigation/resolveDeepLinkPath';
import type { UnifiedDeepLinkData } from 'react-native-appsflyer';

function readString(data: Record<string, unknown> | undefined, key: string): string | null {
  const value = data?.[key];
  return typeof value === 'string' && value.trim() ? value.trim() : null;
}

function readJoinCodeFromAppsFlyerData(data: Record<string, unknown>): string | null {
  const directCode = readString(data, 'code');
  if (directCode) {
    const normalized = normalizeInvitationCode(directCode);
    console.log('normalized', normalized);
    if (isValidInvitationCode(normalized)) {
      console.log('normalized', normalized);
      return normalized;
    }
  }

  for (const key of ['link', 'af_dp'] as const) {
    const urlValue = readString(data, key);
    if (!urlValue) {
      continue;
    }
    try {
      const fromQuery = new URL(urlValue).searchParams.get('code');
      if (!fromQuery) {
        continue;
      }
      const normalized = normalizeInvitationCode(fromQuery);
      if (isValidInvitationCode(normalized)) {
        return normalized;
      }
    } catch {
      // Ignore malformed URLs in attribution payload.
    }
  }

  return null;
}

/**
 * Maps AppsFlyer OneLink / UDL payload into notification-style action paths.
 *
 * Configure in AppsFlyer dashboard (OneLink custom params):
 * - `action` — e.g. `/events/42/media` or `/join?code=ABC123`
 * - `deep_link_value` — same path shape (UDL default)
 * - `code` — invite links such as `.../invite?code=ABC123`
 */
export function resolveActionPathFromAppsFlyerDeepLink(
  result: UnifiedDeepLinkData | null | undefined,
): string | null {
  if (!result || result.deepLinkStatus !== 'FOUND' || !result.data) {
    return null;
  }

  const data = result.data as Record<string, unknown>;
  const joinCode = readJoinCodeFromAppsFlyerData(data);
  if (joinCode) {
    const joinPath = `/join?code=${joinCode}`;
    if (resolveAppActionPath(joinPath)) {
      return joinPath;
    }
  }

  const candidates = [
    readString(data, 'action'),
    readString(data, 'deep_link_value'),
    readString(data, 'link'),
    readString(data, 'af_dp'),
  ].filter((value): value is string => Boolean(value));

  for (const candidate of candidates) {
    const actionPath = resolveActionPathFromDeepLink(candidate);
    if (resolveAppActionPath(actionPath)) {
      return actionPath;
    }
  }

  return null;
}
