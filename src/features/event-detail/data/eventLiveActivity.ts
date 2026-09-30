import { EventType } from '@/src/core/api';
import {
  buildClipEventCameraInvocationUrl,
  buildClipEventInvocationUrl,
} from '@/src/core/config/appClip';
import type { Event } from '@/src/domain/entities';
import { parseEventApiDateMs } from '@/src/features/events/data/eventDateTime';
import { EVENT_ALBUM_UPLOAD_WINDOW_AFTER_START_MS } from '@/src/features/home/presentation/components/utils/eventCalendar';
import { getEventType } from '@/src/features/home/presentation/utils/eventDisplay';
import type { TFunction } from 'i18next';
import type { RecapLiveActivityPayload } from 'recap-live-activity';
import { eventGuestsGoing } from './eventDetailDerived';

export function isEventEligibleForLiveActivity(
  eventDateIso: string | null | undefined,
  now: Date = new Date(),
): boolean {
  const raw = eventDateIso?.trim() ?? '';
  if (!raw) {
    return false;
  }
  return getEventType(raw, now) === EventType.EventLive;
}

export function liveActivityStaleDateMs(eventDateIso: string | null | undefined): number {
  const startMs = parseEventApiDateMs(eventDateIso);
  if (startMs === null) {
    return Date.now() + EVENT_ALBUM_UPLOAD_WINDOW_AFTER_START_MS;
  }
  return startMs + EVENT_ALBUM_UPLOAD_WINDOW_AFTER_START_MS;
}

export function liveActivityGuestCount(event: Event | null | undefined): number {
  if (typeof event?.goingCount === 'number' && Number.isFinite(event.goingCount)) {
    return Math.max(0, Math.floor(event.goingCount));
  }
  return eventGuestsGoing(event ?? null).length;
}

export function buildEventLiveActivityPayload(input: {
  event: Event;
  guestCount: number;
  photoCount: number;
  t: TFunction;
}): RecapLiveActivityPayload {
  const guestCount = Math.max(0, input.guestCount);
  const photoCount = Math.max(0, input.photoCount);
  return {
    eventId: input.event.id,
    eventTitle: input.event.title.trim(),
    guestCount,
    photoCount,
    appName: input.t('liveActivity.appName'),
    body: input.t('liveActivity.body'),
    uploadTitle: input.t('liveActivity.uploadPhoto'),
    guestsLabel: input.t(guestCount === 1 ? 'liveActivity.guestsOne' : 'liveActivity.guests', {
      count: guestCount,
    }),
    photosLabel: input.t(photoCount === 1 ? 'liveActivity.photosOne' : 'liveActivity.photos', {
      count: photoCount,
    }),
    cameraURL: buildClipEventCameraInvocationUrl(input.event.id, {
      invitationCode: input.event.invitationCode,
      title: input.event.title,
    }),
    eventURL: buildClipEventInvocationUrl(input.event.id),
    staleDateMs: liveActivityStaleDateMs(input.event.date),
  };
}
