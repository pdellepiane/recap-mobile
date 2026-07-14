import { eventRepository } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import i18n from '@/src/i18n/i18n';
import { showShortUserMessage } from '@/src/ui';
import type { TFunction } from 'i18next';

function translate(t?: TFunction) {
  return t ?? i18n.t.bind(i18n);
}

export function resolveJoinEventInvitationErrorMessage(error: unknown, t?: TFunction): string {
  const tr = translate(t);
  if (isApiRequestError(error)) {
    if (error.statusCode === 403) {
      return tr('home.joinEventCodeForbidden');
    }
    return error.message || tr('home.joinEventCodeInvalid');
  }
  return tr('home.joinEventCodeError');
}

export function showJoinEventInvitationError(error: unknown, t?: TFunction): void {
  showShortUserMessage(resolveJoinEventInvitationErrorMessage(error, t));
}

/** Join via invitation code; shows toast on failure. Returns event id on success. */
export async function attemptJoinEventByInvitationCode(
  invitationCode: string,
  t?: TFunction,
): Promise<string | null> {
  const tr = translate(t);
  try {
    const eventId = await eventRepository.joinEventByInvitationCode(invitationCode);
    if (!eventId) {
      showShortUserMessage(tr('home.joinEventCodeInvalid'));
      return null;
    }
    return eventId;
  } catch (error) {
    showJoinEventInvitationError(error, t);
    return null;
  }
}
