import type { Event as DomainEvent } from '@/src/domain/entities';

const cache = new Map<string, DomainEvent>();
/** Event ids hydrated from a full detail payload (import) so the screen can skip a refetch. */
const prefetchedAt = new Map<string, number>();
const PREFETCH_FRESH_MS = 30_000;

/** Stores events from the last home feed load so detail can render instantly. */
export function seedHomeEventCache(events: DomainEvent[]): void {
  const now = Date.now();
  for (const e of events) {
    const prefetched = prefetchedAt.get(e.id);
    if (prefetched != null && now - prefetched <= PREFETCH_FRESH_MS) {
      continue;
    }
    cache.set(e.id, e);
  }
}

export function getCachedHomeEvent(eventId: string): DomainEvent | undefined {
  return cache.get(eventId);
}

/** Puts a freshly created (or updated) event in the home snapshot used by detail. */
export function upsertCachedHomeEvent(event: DomainEvent): void {
  cache.set(event.id, event);
}

/**
 * Stores a full event payload (POST import) so detail can open with owner and schedule
 * already known, without GET /api/events/:id.
 */
export function rememberPrefetchedEventDetail(event: DomainEvent): void {
  cache.set(event.id, event);
  prefetchedAt.set(event.id, Date.now());
}

/** Full detail written moments ago, or null once it is stale. */
export function peekPrefetchedEventDetail(eventId: string): DomainEvent | null {
  const at = prefetchedAt.get(eventId);
  if (at == null || Date.now() - at > PREFETCH_FRESH_MS) {
    return null;
  }
  return cache.get(eventId) ?? null;
}
