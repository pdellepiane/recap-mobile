import { parseDateIso } from './createEventCalendar';
import { type CreateEventDraft } from './createEventDraft';
import type { EventCreatePostBody } from '@/src/core/api/types';

const DEFAULT_TIMEZONE = 'America/Lima';

export type CreateEventBodyResult =
  | { ok: true; body: EventCreatePostBody }
  | { ok: false; reason: 'missing_name' };

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

/** Formats a Date as API `Y-m-d H:i:s` in UTC. */
export function formatUtcSqlDateTime(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())} ${pad2(date.getUTCHours())}:${pad2(date.getUTCMinutes())}:${pad2(date.getUTCSeconds())}`;
}

export function deviceTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone?.trim() || DEFAULT_TIMEZONE;
}

function remoteCoverUrl(uri: string | null): string | undefined {
  const value = uri?.trim() ?? '';
  if (value.startsWith('https://') || value.startsWith('http://')) {
    return value;
  }
  return undefined;
}

function datetimeFromDraft(
  draft: CreateEventDraft,
): { datetime: string; withTime: boolean } | null {
  if (draft.schedule) {
    const parsed = parseDateIso(draft.schedule.startDateIso);
    if (!parsed) {
      return null;
    }
    const hasTime = draft.schedule.hasTime !== false;
    const local = new Date(
      parsed.year,
      parsed.monthIndex,
      parsed.day,
      hasTime ? Math.floor(draft.schedule.startMinutes / 60) : 0,
      hasTime ? draft.schedule.startMinutes % 60 : 0,
      0,
    );
    return { datetime: formatUtcSqlDateTime(local), withTime: hasTime };
  }

  const dateIso = draft.dateIso?.trim() ?? '';
  const parsed = parseDateIso(dateIso);
  if (!parsed) {
    return null;
  }
  const localMidnight = new Date(parsed.year, parsed.monthIndex, parsed.day, 0, 0, 0);
  return { datetime: formatUtcSqlDateTime(localMidnight), withTime: false };
}

/** Maps the in-app create-event draft to POST /api/events. Datetime is UTC. */
export function buildCreateEventBody(draft: CreateEventDraft): CreateEventBodyResult {
  const name = draft.name.trim();
  if (!name) {
    return { ok: false, reason: 'missing_name' };
  }

  const body: EventCreatePostBody = {
    name,
  };
  const type = (draft.place?.type ?? draft.type).trim();
  if (type) {
    body.type = type;
  }

  const when = datetimeFromDraft(draft);
  if (when) {
    body.datetime = when.datetime;
    body.with_time = when.withTime;
    body.timezone = deviceTimeZone();
  }

  const city = draft.place?.city?.trim();
  if (city) {
    body.city = city;
  }
  const countryCode = draft.place?.countryCode?.trim().toUpperCase();
  if (countryCode) {
    body.country_code = countryCode;
  }
  const cover = remoteCoverUrl(draft.coverUri);
  if (cover) {
    body.cover_image = cover;
  }

  return { ok: true, body };
}
