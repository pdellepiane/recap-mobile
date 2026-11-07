import { EventType } from '@/src/core/api';
import { parseEventCalendarStartMs } from '@/src/features/events/data/eventDateTime';
import {
  isBeforeEventStartInstant,
  isDuringEventStartPlus24hWindow,
  isSameEventCalendarDayBeforeStartInstant,
} from '@/src/features/home/presentation/components/utils/eventCalendar';
import type { TFunction } from 'i18next';

const MONTHS_ES = [
  'ENE',
  'FEB',
  'MAR',
  'ABR',
  'MAY',
  'JUN',
  'JUL',
  'AGO',
  'SEP',
  'OCT',
  'NOV',
  'DIC',
] as const;

const DATE_BADGE_FALLBACK = { day: '-', month: 'TBD' } as const;

/** Parses ISO datetimes or `YYYY-MM-DD` into day + short Spanish month for the date badge. */
export function eventDateBadgeParts(
  isoDate: string | null | undefined,
  withTime?: boolean,
): {
  day: string;
  month: string;
} {
  const raw = isoDate?.trim() ?? '';
  if (!raw) {
    return DATE_BADGE_FALLBACK;
  }
  const ms = parseEventCalendarStartMs(raw, withTime);
  if (ms !== null) {
    const dt = new Date(ms);
    const month = MONTHS_ES[dt.getMonth()] ?? '---';
    return { day: String(dt.getDate()), month };
  }
  const [y, m, d] = raw.split('-').map((x) => parseInt(x, 10));
  if (!y || !m || !d) {
    return DATE_BADGE_FALLBACK;
  }
  const month = MONTHS_ES[m - 1] ?? '---';
  return { day: String(d), month };
}

/** Home carousel guest line: “+N invitados” for plural (pixel layout). */
export function formatCarouselGuestCountLabel(guestCount: number, t: TFunction): string {
  if (guestCount <= 0) {
    return t('home.carouselGuestsNone');
  }
  if (guestCount === 1) {
    return '1 invitado';
  }
  return t('home.carouselGuestsMany', { count: guestCount });
}

/**
 * Home carousel status: **during** [start, 23:59 of the next local calendar day] → live; caso **(2)**
 * mismo día y antes del instante de inicio → {@link EventType.EventToStartToday}; otro futuro
 * (aún `now < start`) → {@link EventType.EventToStart}; después → finished.
 */
export function getEventType(
  isoDate: string | null | undefined,
  now: Date = new Date(),
): EventType {
  const raw = isoDate?.trim() ?? '';
  if (!raw) {
    return EventType.EventWithoutDate;
  }
  if (isDuringEventStartPlus24hWindow(raw, now)) {
    return EventType.EventLive;
  }
  if (isBeforeEventStartInstant(raw, now)) {
    return isSameEventCalendarDayBeforeStartInstant(raw, now)
      ? EventType.EventToStartToday
      : EventType.EventToStart;
  }
  return EventType.EventFinished;
}

/** First word or full string for greetings like "Hola Paolo". */
export function firstNameFromDisplayName(name: string): string {
  const t = name.trim();
  if (!t) {
    return '';
  }
  return t.split(/\s+/)[0] ?? t;
}
