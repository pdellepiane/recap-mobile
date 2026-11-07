import { resolveApiAssetUrl } from '@/src/core/api/resolveApiAssetUrl';
import type { SinEnvolturasEventItem } from '@/src/core/api/types';
import { parseEventApiDateMs } from '@/src/features/events/data/eventDateTime';

/** Upcoming Sin Envolturas event the signed-in user can import or open. */
export type SinEnvolturasHostEvent = {
  id: string;
  name: string;
  datetime: string;
  timezone: string;
  withTime: boolean;
  coverImageUrl: string | null;
  imported: boolean;
  recapEventId: string | null;
};

const DATE_BADGE_FALLBACK = { day: '–', month: '' } as const;

let preview: SinEnvolturasHostEvent[] | null = null;

/** Holds the list already fetched from the create sheet so the screen can paint immediately. */
export function stageSinEnvolturasEventsPreview(events: SinEnvolturasHostEvent[]): void {
  preview = events;
}

export function peekSinEnvolturasEventsPreview(): SinEnvolturasHostEvent[] | null {
  return preview;
}

export function clearSinEnvolturasEventsPreview(): void {
  preview = null;
}

function positiveId(value: unknown): string | null {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) {
    return String(Math.trunc(value));
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (/^\d+$/.test(trimmed) && trimmed !== '0') {
      return trimmed;
    }
  }
  return null;
}

function withTimeFromApi(value: SinEnvolturasEventItem['with_time'] | null | undefined): boolean {
  return value !== false && value !== 0;
}

export function mapSinEnvolturasEvent(item: SinEnvolturasEventItem): SinEnvolturasHostEvent | null {
  const id = positiveId(item?.id);
  if (!id) {
    return null;
  }
  const cover = typeof item.cover_image === 'string' ? item.cover_image.trim() : '';
  return {
    id,
    name: typeof item.name === 'string' ? item.name.trim() : '',
    datetime: typeof item.datetime === 'string' ? item.datetime.trim() : '',
    timezone: typeof item.timezone === 'string' ? item.timezone.trim() : '',
    withTime: withTimeFromApi(item.with_time),
    coverImageUrl: cover ? resolveApiAssetUrl(cover) : null,
    imported: item.imported === true,
    recapEventId: positiveId(item.recap_event_id),
  };
}

export function sortSinEnvolturasEventsSoonest(
  events: SinEnvolturasHostEvent[],
): SinEnvolturasHostEvent[] {
  return [...events].sort((a, b) => {
    const aMs = parseEventApiDateMs(a.datetime) ?? Number.POSITIVE_INFINITY;
    const bMs = parseEventApiDateMs(b.datetime) ?? Number.POSITIVE_INFINITY;
    return aMs - bMs;
  });
}

function titleMonth(raw: string): string {
  const month = raw.replace(/\./g, '').trim();
  if (!month) {
    return '';
  }
  return month.charAt(0).toLocaleUpperCase() + month.slice(1);
}

function badgeInZone(
  ms: number,
  timeZone: string,
  locale: string,
): { day: string; month: string } | null {
  try {
    const day = new Intl.DateTimeFormat(locale, { day: 'numeric', timeZone }).format(ms);
    const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone }).format(ms);
    return { day, month: titleMonth(month) };
  } catch {
    return null;
  }
}

/**
 * Day + short month for the import card.
 * Timed events use the UTC instant in the event timezone.
 * Date-only events keep the UTC calendar day so a negative offset does not roll to the day before.
 */
export function sinEnvolturasDateBadge(
  datetime: string,
  timezone: string,
  withTime: boolean,
  locale: string,
): { day: string; month: string } {
  const ms = parseEventApiDateMs(datetime);
  if (ms == null) {
    return DATE_BADGE_FALLBACK;
  }
  const zone = timezone.trim() || 'UTC';
  if (!withTime) {
    const utc = new Date(ms);
    const midnight = Date.UTC(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate());
    return badgeInZone(midnight, 'UTC', locale) ?? DATE_BADGE_FALLBACK;
  }
  return badgeInZone(ms, zone, locale) ?? badgeInZone(ms, 'UTC', locale) ?? DATE_BADGE_FALLBACK;
}
