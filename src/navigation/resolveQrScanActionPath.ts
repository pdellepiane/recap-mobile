import {
  isValidInvitationCode,
  parseInvitationCodeFromUrl,
} from '@/src/features/home/data/invitationCode';
import { resolveAppActionPath } from '@/src/navigation/resolveAppActionPath';
import { resolveActionPathFromDeepLink } from '@/src/navigation/resolveDeepLinkPath';
import { parseJoinCodeFromActionPath } from '@/src/navigation/resolveJoinCodeActionPath';

const SHARE_EVENT_PATH = /^\/event\/([^/]+)\/?$/;

export type QrScanTarget =
  | { kind: 'join'; invitationCode: string }
  | { kind: 'action'; actionPath: string }
  | { kind: 'event'; eventId: string };

function extractShareEventIdentity(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const match = url.pathname.match(SHARE_EVENT_PATH);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

function extractInvitationCode(value: string): string | null {
  const actionPath = resolveActionPathFromDeepLink(value);
  const fromJoinPath = parseJoinCodeFromActionPath(actionPath);
  if (fromJoinPath && isValidInvitationCode(fromJoinPath)) {
    return fromJoinPath;
  }
  return parseInvitationCodeFromUrl(value);
}

/**
 * Maps scanned QR payload into an in-app navigation target when possible.
 */
export function resolveQrScanTarget(value: string): QrScanTarget | null {
  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const invitationCode = extractInvitationCode(trimmed);
  if (invitationCode) {
    return { kind: 'join', invitationCode };
  }

  const actionPath = resolveActionPathFromDeepLink(trimmed);
  if (resolveAppActionPath(actionPath)) {
    return { kind: 'action', actionPath };
  }

  const shareIdentity = extractShareEventIdentity(trimmed);
  if (shareIdentity) {
    return { kind: 'event', eventId: shareIdentity };
  }

  return null;
}
