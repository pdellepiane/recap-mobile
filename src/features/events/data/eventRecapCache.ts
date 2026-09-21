import type { EventRecapBundle, RecapSettings } from '@/src/features/event-detail/data/eventRecap';

const cache = new Map<string, EventRecapBundle>();

/** Last recap payload per event so the viewer can open on a photo instead of a loader. */
export function setCachedEventRecap(eventId: string, bundle: EventRecapBundle): void {
  const id = eventId.trim();
  if (!id) {
    return;
  }
  cache.set(id, bundle);
}

export function getCachedEventRecap(eventId: string): EventRecapBundle | undefined {
  return cache.get(eventId.trim());
}

export function clearCachedEventRecap(eventId: string): void {
  const id = eventId.trim();
  if (!id) {
    return;
  }
  cache.delete(id);
}

export function patchCachedEventRecapSettings(eventId: string, settings: RecapSettings): void {
  const id = eventId.trim();
  const current = cache.get(id);
  if (!current) {
    return;
  }
  cache.set(id, { ...current, settings });
}
