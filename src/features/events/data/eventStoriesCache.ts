import type { EventStorySlide } from '@/src/features/event-detail/data/eventStories';

const cache = new Map<string, EventStorySlide[]>();
const listeners = new Map<string, Set<(slides: EventStorySlide[]) => void>>();

function publishEventStorySlides(
  eventId: string,
  slides: EventStorySlide[],
  replace: boolean,
): void {
  const id = eventId.trim();
  if (!id) {
    return;
  }
  const current = cache.get(id);
  if (!replace && current && slides.length < current.length) {
    return;
  }
  cache.set(id, slides);
  listeners.get(id)?.forEach((listener) => {
    listener(slides);
  });
}

/**
 * Last story slides per event so the viewer can open on a photo instead of a loader.
 * Shorter pages are ignored so a refresh does not shrink a list the viewer is already playing.
 */
export function setCachedEventStorySlides(eventId: string, slides: EventStorySlide[]): void {
  publishEventStorySlides(eventId, slides, false);
}

/** Finished fetch. Replaces the list even when photos were removed. */
export function replaceCachedEventStorySlides(eventId: string, slides: EventStorySlide[]): void {
  publishEventStorySlides(eventId, slides, true);
}

export function getCachedEventStorySlides(eventId: string): EventStorySlide[] | undefined {
  return cache.get(eventId.trim());
}

export function subscribeEventStorySlides(
  eventId: string,
  listener: (slides: EventStorySlide[]) => void,
): () => void {
  const id = eventId.trim();
  if (!id) {
    return () => undefined;
  }
  const current = listeners.get(id) ?? new Set<(slides: EventStorySlide[]) => void>();
  current.add(listener);
  listeners.set(id, current);
  return () => {
    current.delete(listener);
    if (current.size === 0) {
      listeners.delete(id);
    }
  };
}
