import { prefetchRecapPhotoPalette } from './useRecapPhotoPalette';
import { eventRepository } from '@/src/core/di/container';
import {
  recapAllPhotoUrls,
  recapOpeningImageUrls,
  type EventRecapBundle,
} from '@/src/features/event-detail/data/eventRecap';
import { appendRemoteImageEpoch } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';

const inflight = new Map<string, Promise<EventRecapBundle | null>>();

function prefetchUrls(urls: string[], epoch: number): void {
  urls.forEach((url) => {
    prefetchRecapPhotoPalette(url);
    void ExpoImage.prefetch(appendRemoteImageEpoch(url, epoch)).catch(() => {
      // Viewer can still fetch on screen if a single URL fails.
    });
  });
}

/**
 * Fetches recap stories and warms photos in the background.
 * Resolves as soon as the API payload is cached so navigation is not blocked on images.
 */
export function warmEventRecap(eventId: string, epoch: number): Promise<EventRecapBundle | null> {
  const id = eventId.trim();
  if (!id) {
    return Promise.resolve(null);
  }
  const pending = inflight.get(id);
  if (pending) {
    return pending;
  }
  const request = (async () => {
    try {
      const bundle = await eventRepository.fetchEventRecap(id);
      if (!bundle) {
        return null;
      }
      const opening = recapOpeningImageUrls(bundle);
      prefetchUrls(opening, epoch);
      const rest = recapAllPhotoUrls(bundle).filter((url) => !opening.includes(url));
      prefetchUrls(rest, epoch);
      return bundle;
    } catch {
      return null;
    } finally {
      inflight.delete(id);
    }
  })();
  inflight.set(id, request);
  return request;
}

/** Start warming if needed, then open immediately. */
export function openWarmedEventRecap(
  eventId: string,
  epoch: number,
  goToEventRecap: (id: string) => void,
): void {
  void warmEventRecap(eventId, epoch);
  goToEventRecap(eventId);
}
