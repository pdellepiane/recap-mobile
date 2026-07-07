import {
  isValidInvitationCode,
  normalizeInvitationCode,
} from '@/src/features/home/data/invitationCode';
import { routePaths } from '@/src/navigation/routes';

/** Parses `/join?code=ABC123` or `/join/ABC123` action paths. */
export function parseJoinCodeFromActionPath(actionPath: string): string | null {
  const path = actionPath.trim();
  if (!path.startsWith('/join')) {
    return null;
  }

  const queryIndex = path.indexOf('?');
  if (queryIndex >= 0) {
    const params = new URLSearchParams(path.slice(queryIndex + 1));
    const fromQuery = params.get('code');
    if (fromQuery) {
      return normalizeInvitationCode(fromQuery);
    }
  }

  const segmentMatch = path.match(/^\/join\/([A-Za-z0-9]+)/);
  if (segmentMatch?.[1]) {
    return normalizeInvitationCode(segmentMatch[1]);
  }

  return null;
}

/** Maps join-by-code action paths to the join-event-code modal route. */
export function resolveJoinEventCodeAppPath(actionPath: string): string | null {
  const code = parseJoinCodeFromActionPath(actionPath);
  if (!code || !isValidInvitationCode(code)) {
    return null;
  }
  return routePaths.joinEventCode(code);
}
