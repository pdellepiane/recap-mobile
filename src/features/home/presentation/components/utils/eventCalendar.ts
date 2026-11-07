/**
 * Event timing from API `datetime` (ISO). **Four reusable UI buckets** (local timezone):
 *
 * 1. {@link isBeforeEventCalendarDay} — calendar days before the event day (no clock).
 * 2. {@link isSameEventCalendarDayBeforeStartInstant} — **on** the event’s calendar day, but **before** the start time.
 * 3. {@link isDuringEventStartPlus24hWindow} — from **start instant** through **23:59:59.999 of the next local calendar day**.
 * 4. {@link isAfterEventStartPlus24hWindow} — strictly after that end (e.g. “pasado”, fin ventana).
 *
 * Also: {@link isBeforeEventStartInstant} ⇔ (1) ∨ (2) ⇔ `now < start`.
 */
import { parseEventCalendarStartMs } from '@/src/features/events/data/eventDateTime';

function parseEventStartMs(isoDate: string | null | undefined): number | null {
  return parseEventCalendarStartMs(isoDate);
}

function startOfLocalCalendarDayMs(utcMs: number): number {
  const d = new Date(utcMs);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function eventLocalDayStartMs(isoDate: string): number | null {
  const ms = parseEventStartMs(isoDate);
  return ms === null ? null : startOfLocalCalendarDayMs(ms);
}

function todayLocalDayStartMs(now: Date): number {
  return startOfLocalCalendarDayMs(now.getTime());
}

/**
 * End of the live / album window: **23:59:59.999** local time on the calendar day
 * after the event’s local calendar day (e.g. Saturday event → Sunday 23:59:59.999).
 */
export function eventLiveWindowEndMs(isoDate: string | null | undefined): number | null {
  const raw = isoDate?.trim() ?? '';
  if (!raw) {
    return null;
  }
  const eventDayStart = eventLocalDayStartMs(raw);
  if (eventDayStart === null) {
    return null;
  }
  const end = new Date(eventDayStart);
  end.setDate(end.getDate() + 1);
  end.setHours(23, 59, 59, 999);
  return end.getTime();
}

// ---------------------------------------------------------------------------
// (1) Before event calendar day only
// ---------------------------------------------------------------------------

/**
 * True when `now` is before the event calendar day (no clock).
 */
export function isBeforeEventCalendarDay(isoDate: string, now: Date = new Date()): boolean {
  const eventDay = eventLocalDayStartMs(isoDate);
  if (eventDay === null) {
    return false;
  }
  return todayLocalDayStartMs(now) < eventDay;
}

/**
 * True when `now` falls on the event’s **local calendar day** (medianoche a medianoche); no mira la hora.
 */
export function isEventCalendarDayToday(isoDate: string, now: Date = new Date()): boolean {
  const eventDay = eventLocalDayStartMs(isoDate);
  if (eventDay === null) {
    return false;
  }
  return eventDay === todayLocalDayStartMs(now);
}

// ---------------------------------------------------------------------------
// (2) Same calendar day as event, but before start instant (time-of-day)
// ---------------------------------------------------------------------------

/**
 * True when `now` is strictly before the event start instant (full `datetime`: día + hora + min + seg + ms).
 */
export function isBeforeEventStartInstant(isoDate: string, now: Date = new Date()): boolean {
  const startMs = parseEventStartMs(isoDate);
  if (startMs === null) {
    return false;
  }
  return now.getTime() < startMs;
}

/**
 * Caso **(2)**: mismo día de calendario local que el evento, y `now` **antes** de la hora:minuto:segundo
 * de inicio del `datetime` (equivale a {@link isEventCalendarDayToday} ∧ {@link isBeforeEventStartInstant}).
 */
export function isSameEventCalendarDayBeforeStartInstant(
  isoDate: string,
  now: Date = new Date(),
): boolean {
  return isEventCalendarDayToday(isoDate, now) && isBeforeEventStartInstant(isoDate, now);
}

// ---------------------------------------------------------------------------
// (3) During [start, end of next calendar day]
// ---------------------------------------------------------------------------
/**
 * True when `now` is in the live window: from start through 23:59:59.999 of the next local day.
 */
export function isDuringEventStartPlus24hWindow(isoDate: string, now: Date = new Date()): boolean {
  const startMs = parseEventStartMs(isoDate);
  const endMs = eventLiveWindowEndMs(isoDate);
  if (startMs === null || endMs === null) {
    return false;
  }
  const t = now.getTime();
  return t >= startMs && t <= endMs;
}

// ---------------------------------------------------------------------------
// (4) After live window end (strict)
// ---------------------------------------------------------------------------

/**
 * True when `now` is strictly after the live window (e.g. “Mis eventos pasados” cutoff).
 */
export function isAfterEventStartPlus24hWindow(isoDate: string, now: Date = new Date()): boolean {
  const endMs = eventLiveWindowEndMs(isoDate);
  if (endMs === null) {
    return false;
  }
  return now.getTime() > endMs;
}
