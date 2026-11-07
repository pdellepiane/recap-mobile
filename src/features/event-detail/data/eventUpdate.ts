import type { EventUpdatePatchBody } from '@/src/core/api/types';
import {
  deviceTimeZone,
  formatUtcSqlDateTime,
} from '@/src/features/create-event/data/createEventBody';
import { parseDateIso } from '@/src/features/create-event/data/createEventCalendar';
import type {
  CreateEventPlace,
  CreateEventSchedule,
} from '@/src/features/create-event/data/createEventDraft';

function trimOrUndefined(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim() ?? '';
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Drops empty strings so the PATCH body always has at least one real field. */
export function compactEventUpdateBody(body: EventUpdatePatchBody): EventUpdatePatchBody | null {
  const next: EventUpdatePatchBody = {};
  const name = trimOrUndefined(body.name);
  if (name) {
    next.name = name;
  }
  const type = trimOrUndefined(body.type);
  if (type) {
    next.type = type;
  }
  const datetime = trimOrUndefined(body.datetime);
  if (datetime) {
    next.datetime = datetime;
  }
  if (body.with_time !== undefined) {
    next.with_time = body.with_time;
  }
  const timezone = trimOrUndefined(body.timezone);
  if (timezone) {
    next.timezone = timezone;
  }
  const city = trimOrUndefined(body.city);
  if (city) {
    next.city = city;
  }
  const country = trimOrUndefined(body.country_code)?.toUpperCase();
  if (country) {
    next.country_code = country;
  }
  const cover = trimOrUndefined(body.cover_image);
  if (cover && (cover.startsWith('https://') || cover.startsWith('http://'))) {
    next.cover_image = cover;
  }
  return Object.keys(next).length > 0 ? next : null;
}

export function buildEventUpdateFromSchedule(input: {
  schedule: CreateEventSchedule;
  place: CreateEventPlace | null;
  hasTime?: boolean;
}): EventUpdatePatchBody | null {
  const parsed = parseDateIso(input.schedule.startDateIso);
  if (!parsed) {
    return compactEventUpdateBody({
      city: input.place?.city ?? undefined,
      country_code: input.place?.countryCode ?? undefined,
    });
  }
  const hour = input.hasTime === false ? 0 : Math.floor(input.schedule.startMinutes / 60);
  const minute = input.hasTime === false ? 0 : input.schedule.startMinutes % 60;
  const local = new Date(parsed.year, parsed.monthIndex, parsed.day, hour, minute, 0);
  return compactEventUpdateBody({
    datetime: formatUtcSqlDateTime(local),
    with_time: input.hasTime !== false,
    timezone: deviceTimeZone(),
    city: input.place?.city ?? undefined,
    country_code: input.place?.countryCode ?? undefined,
  });
}
