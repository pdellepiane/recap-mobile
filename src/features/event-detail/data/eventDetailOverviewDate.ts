import {
  isEventDateOnly,
  parseEventCalendarStartMs,
} from '@/src/features/events/data/eventDateTime';

/**
 * Overview date row. Date-only events (`with_time` false or 00:00:00) show
 * day + month + year and omit the clock until the owner sets a time.
 */
export function formatEventDetailOverviewDateLines(
  isoDate: string | null | undefined,
  language: string,
  withTime?: boolean,
): { dateLine: string; timeLine: string | null } {
  const trimmed = isoDate?.trim() ?? '';
  const ms = parseEventCalendarStartMs(trimmed, withTime);
  if (ms === null) {
    return { dateLine: trimmed.length > 0 ? trimmed : '—', timeLine: null };
  }
  const d = new Date(ms);
  const locale = language.startsWith('es') ? 'es' : 'en';
  const dateOnly = isEventDateOnly(trimmed, withTime);
  const dateLineRaw = new Intl.DateTimeFormat(
    locale,
    dateOnly
      ? { day: 'numeric', month: 'long', year: 'numeric' }
      : { weekday: 'long', day: 'numeric', month: 'long' },
  ).format(d);
  const dateLine = dateLineRaw.charAt(0).toUpperCase() + dateLineRaw.slice(1);

  if (dateOnly) {
    return { dateLine, timeLine: null };
  }

  let h = d.getHours();
  const mins = d.getMinutes();
  const isPm = h >= 12;
  const ampm = isPm ? 'pm' : 'am';
  h = h % 12;
  if (h === 0) {
    h = 12;
  }
  const timeLine = `${String(h).padStart(2, '0')} : ${String(mins).padStart(2, '0')} ${ampm}`;

  return { dateLine, timeLine };
}
