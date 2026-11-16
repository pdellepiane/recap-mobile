import { hostsLineForDetailView } from '../../data/eventDetailDerived';
import {
  buildEventStoriesBundle,
  eventStorySlideDurationMs,
  mergeEventStorySlides,
  type EventStoriesBundle,
  type EventStorySlide,
} from '../../data/eventStories';
import { EVENT_STORIES_BOTTOM_CHROME_HEIGHT } from '../components/stories/EventStoriesChrome';
import { useEventDetailRoute } from '../context/EventDetailRouteContext';
import { useEventStoriesViewer } from './useEventStoriesViewer';
import { useSwipeDownToClose } from './useSwipeDownToClose';
import { peekWarmingEventStories, warmEventStories } from './warmEventStories';
import { eventRepository } from '@/src/core/di/container';
import { useAbortController } from '@/src/core/hooks/useAbortController';
import { isAbortError } from '@/src/core/http/isAbortError';
import {
  getCachedEventStorySlides,
  subscribeEventStorySlides,
} from '@/src/features/events/data/eventStoriesCache';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { appendRemoteImageEpoch, useRemoteImageCacheEpoch } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { InteractionManager } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Vote = 'like' | 'dislike';

/**
 * Owns stories-viewer state and interactions (progress, swipe-close, voting).
 */
export function useEventStoriesScreen(eventId: string) {
  const insets = useSafeAreaInsets();
  const { goBack } = useCoordinator();
  const { event } = useEventDetailRoute();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const { beginRequest, endRequest, abortAll } = useAbortController();
  const cachedSlides = getCachedEventStorySlides(eventId);
  const [isLoading, setIsLoading] = useState(cachedSlides === undefined);
  const [slides, setSlides] = useState<EventStorySlide[]>(cachedSlides ?? []);
  const [votes, setVotes] = useState<Partial<Record<number, Vote>>>({});
  const authorName = hostsLineForDetailView(event);
  const bundle = useMemo<EventStoriesBundle | null>(
    () =>
      buildEventStoriesBundle(slides, {
        name: authorName,
        avatarUrl: event?.coverImageUrl,
      }),
    [authorName, event?.coverImageUrl, slides],
  );
  const slideCount = bundle?.slides.length ?? 0;
  const isReady = slideCount > 0;

  useEffect(() => {
    if (!eventId) {
      setIsLoading(false);
      setSlides([]);
      return undefined;
    }
    const cached = getCachedEventStorySlides(eventId);
    setSlides(cached ?? []);
    setIsLoading(!cached?.length);
    const unsubscribe = subscribeEventStorySlides(eventId, (next) => {
      setSlides((current) => mergeEventStorySlides(current, next));
      if (next.length > 0) {
        setIsLoading(false);
      }
    });
    const controller = beginRequest();
    void (async () => {
      const pending = peekWarmingEventStories(eventId);
      try {
        const next = pending
          ? await pending
          : cached
            ? await eventRepository.fetchEventStorySlides(eventId, { signal: controller.signal })
            : await warmEventStories(eventId, mediaCacheEpoch);
        if (controller.signal.aborted) {
          return;
        }
        const latest = getCachedEventStorySlides(eventId);
        setSlides((current) => {
          if (latest) {
            return mergeEventStorySlides(current, latest);
          }
          if (next && next.length > 0) {
            return mergeEventStorySlides(current, next);
          }
          return current.length === 0 ? [] : current;
        });
      } catch (e) {
        if (!isAbortError(e) && !controller.signal.aborted && !cached) {
          const latest = getCachedEventStorySlides(eventId);
          if (!latest?.length) {
            setSlides([]);
          }
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
        endRequest(controller);
      }
    })();
    return () => {
      unsubscribe();
      abortAll();
    };
  }, [abortAll, beginRequest, endRequest, eventId, mediaCacheEpoch]);

  const onFinish = useCallback(() => {
    goBack();
  }, [goBack]);

  const durationMsForIndex = useCallback(
    (index: number) => eventStorySlideDurationMs(slides[index]),
    [slides],
  );
  const {
    currentIndex,
    progress,
    goPrev,
    goNext,
    pauseProgress,
    resumeProgress,
    isHeld,
    setMediaWaiting,
  } = useEventStoriesViewer(slideCount, onFinish, durationMsForIndex);
  const nextPhotoUrl = slides[currentIndex + 1]?.imageUrl.trim() ?? '';

  useEffect(() => {
    if (!nextPhotoUrl) {
      return undefined;
    }
    let cancelled = false;
    const task = InteractionManager.runAfterInteractions(() => {
      if (cancelled) {
        return;
      }
      void ExpoImage.prefetch(appendRemoteImageEpoch(nextPhotoUrl, mediaCacheEpoch)).catch(
        () => undefined,
      );
    });
    return () => {
      cancelled = true;
      task.cancel();
    };
  }, [mediaCacheEpoch, nextPhotoUrl]);
  const {
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    blocksTapRef,
  } = useSwipeDownToClose(onFinish, currentIndex);
  const onGoPrev = useCallback(() => {
    if (blocksTapRef.current) {
      return;
    }
    goPrev();
  }, [blocksTapRef, goPrev]);
  const onGoNext = useCallback(() => {
    if (blocksTapRef.current) {
      return;
    }
    goNext();
  }, [blocksTapRef, goNext]);

  const vote = votes[currentIndex];
  const slide = bundle?.slides[currentIndex];
  const tapStripTop = insets.top + 100;
  const tapStripBottom = insets.bottom + EVENT_STORIES_BOTTOM_CHROME_HEIGHT;

  const setVote = (v: Vote) => {
    setVotes((prev) => ({
      ...prev,
      [currentIndex]: prev[currentIndex] === v ? undefined : v,
    }));
  };

  return {
    insets,
    goBack,
    isLoading,
    isReady,
    bundle,
    slideCount,
    currentIndex,
    progress,
    goPrev: onGoPrev,
    goNext: onGoNext,
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    vote,
    slide,
    tapStripTop,
    tapStripBottom,
    setVote,
    pauseProgress,
    resumeProgress,
    isHeld,
    setMediaWaiting,
  };
}
