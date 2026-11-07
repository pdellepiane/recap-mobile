import { eventRepository } from '@/src/core/di/container';
import type { EventStorySlide } from '@/src/features/event-detail/data/eventStories';
import {
  getCachedEventStorySlides,
  subscribeEventStorySlides,
} from '@/src/features/events/data/eventStoriesCache';
import { appendRemoteImageEpoch } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';

const inflight = new Map<string, Promise<EventStorySlide[] | null>>();

function prefetchFirstPhoto(slides: EventStorySlide[], epoch: number): void {
  const url = slides[0]?.imageUrl.trim();
  if (!url) {
    return;
  }
  void ExpoImage.prefetch(appendRemoteImageEpoch(url, epoch)).catch(() => {
    // The open story still loads this photo on screen.
  });
}

/**
 * Fetches story slides and warms only the first photo.
 * Later photos load when the viewer reaches them so a tap does not decode the whole album.
 */
export function warmEventStories(
  eventId: string,
  epoch: number,
): Promise<EventStorySlide[] | null> {
  const id = eventId.trim();
  if (!id) {
    return Promise.resolve(null);
  }
  const pending = inflight.get(id);
  if (pending) {
    return pending;
  }
  const request = (async () => {
    let warmedFirst = false;
    const unsubscribe = subscribeEventStorySlides(id, (slides) => {
      if (warmedFirst || slides.length === 0) {
        return;
      }
      warmedFirst = true;
      prefetchFirstPhoto(slides, epoch);
    });
    try {
      const slides = await eventRepository.fetchEventStorySlides(id);
      const cached = getCachedEventStorySlides(id) ?? slides;
      if (!warmedFirst) {
        prefetchFirstPhoto(cached ?? [], epoch);
      }
      return cached;
    } catch {
      return getCachedEventStorySlides(id) ?? null;
    } finally {
      unsubscribe();
      inflight.delete(id);
    }
  })();
  inflight.set(id, request);
  return request;
}

/** In-flight warm for this event, if the detail screen already started one. */
export function peekWarmingEventStories(
  eventId: string,
): Promise<EventStorySlide[] | null> | undefined {
  return inflight.get(eventId.trim());
}

/** Start warming if needed, then open immediately. */
export function openWarmedEventStories(
  eventId: string,
  epoch: number,
  goToEventStories: (id: string) => void,
): void {
  void warmEventStories(eventId, epoch);
  goToEventStories(eventId);
}
