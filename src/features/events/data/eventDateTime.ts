const SQL_DATETIME_RE = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?)$/;

/**
 * Normalizes API `datetime` for consistent parsing.
 *
 * Home lists often return SQL-style UTC without a zone (`2026-07-03 02:56:00`);
 * detail returns ISO with offset (`2026-07-03T02:56:00+00:00`). `Date.parse` treats
 * the former as local time, which flips {@link getEventType} and calendar buckets.
 */
export function normalizeEventApiDateTime(raw: string | null | undefined): string {
  const trimmed = raw?.trim() ?? '';
  if (!trimmed) {
    return '';
  }
  if (trimmed.includes('T') || /(?:Z|[+-]\d{2}:\d{2})$/i.test(trimmed)) {
    return trimmed;
  }
  const sql = SQL_DATETIME_RE.exec(trimmed);
  if (sql) {
    return `${sql[1]}T${sql[2]}Z`;
  }
  return trimmed;
}

/** Parses normalized API datetime to epoch ms, or `null` when invalid/empty. */
export function parseEventApiDateMs(raw: string | null | undefined): number | null {
  const normalized = normalizeEventApiDateTime(raw);
  if (!normalized) {
    return null;
  }
  const ms = Date.parse(normalized);
  return Number.isNaN(ms) ? null : ms;
}

export function isUtcCalendarMidnight(ms: number): boolean {
  const d = new Date(ms);
  return (
    d.getUTCHours() === 0 &&
    d.getUTCMinutes() === 0 &&
    d.getUTCSeconds() === 0 &&
    d.getUTCMilliseconds() === 0
  );
}

function isLocalClockMidnight(ms: number): boolean {
  const d = new Date(ms);
  return d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0;
}

/**
 * Date-only: `with_time` false, or a 00:00:00 clock (create flow cannot set a time).
 * Timed events at exactly 00:00 UTC are still date-only unless `withTime` is true.
 */
export function isEventDateOnly(
  raw: string | null | undefined,
  withTime?: boolean,
): boolean {
  if (withTime === false) {
    return true;
  }
  const ms = parseEventApiDateMs(raw);
  if (ms === null) {
    return true;
  }
  if (withTime === true) {
    return isLocalClockMidnight(ms);
  }
  return isUtcCalendarMidnight(ms) || isLocalClockMidnight(ms);
}

/**
 * Instant used for badges, countdown, and local calendar buckets.
 *
 * Date-only events are stored as UTC midnight of that calendar date
 * (`2026-10-23T00:00:00+00:00`). `Date` in America/Lima is the previous
 * evening (22 Oct 19:00). Treat that as the UTC date at local 00:00.
 */
export function parseEventCalendarStartMs(
  raw: string | null | undefined,
  withTime?: boolean,
): number | null {
  const ms = parseEventApiDateMs(raw);
  if (ms === null) {
    return null;
  }
  if (!isEventDateOnly(raw, withTime)) {
    return ms;
  }
  const d = new Date(ms);
  if (withTime === true) {
    return ms;
  }
  if (isUtcCalendarMidnight(ms)) {
    return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0).getTime();
  }
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
}
