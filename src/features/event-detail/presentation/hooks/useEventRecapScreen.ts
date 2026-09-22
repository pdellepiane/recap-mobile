import { createRecapStoryVideo } from '../../data/createRecapStoryVideo';
import { getEventOrganizerStatus } from '../../data/eventOrganizer';
import {
  RECAP_CARD_MS,
  recapBackdropImageUrl,
  recapStoryDurationMs,
  recapStoryFrameCount,
  recapStoryFrameHoldMs,
  recapStoryFrameProgress,
  recapStoryFrameUrls,
  toggleRecapGroup,
  type EventRecapBundle,
  type RecapGroupKey,
} from '../../data/eventRecap';
import { EVENT_RECAP_BOTTOM_CHROME_HEIGHT } from '../components/recap/EventRecapBottomChrome';
import { EVENT_RECAP_HIDDEN_SECTION_BAR_HEIGHT } from '../components/recap/EventRecapHiddenSectionBar';
import { useEventDetail } from './useEventDetail';
import { useEventStoriesViewer } from './useEventStoriesViewer';
import { useSwipeDownToClose } from './useSwipeDownToClose';
import { warmEventRecap } from './warmEventRecap';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { useAbortController } from '@/src/core/hooks/useAbortController';
import { isAbortError } from '@/src/core/http/isAbortError';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { getCachedEventRecap } from '@/src/features/events/data/eventRecapCache';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showShortUserMessage, useRemoteImageCacheEpoch } from '@/src/ui';
import { deleteAsync } from 'expo-file-system/legacy';
import { Image as ExpoImage } from 'expo-image';
import * as Sharing from 'expo-sharing';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { captureRef } from 'react-native-view-shot';

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

/** Lets the story commit the next beat and paint its photos before the screenshot. */
async function settleStoryFrame(): Promise<void> {
  await wait(32);
  await new Promise<void>((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve());
    });
  });
  await wait(480);
}

function isShareDismissed(error: unknown): boolean {
  const message = error instanceof Error ? error.message : '';
  return /cancel|dismiss|did not share/i.test(message);
}

/**
 * Recap viewer: up to four group stories from GET /api/events/:id/recap.
 */
export function useEventRecapScreen(eventId: string) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { goBack } = useCoordinator();
  const { event } = useEventDetail(eventId);
  const { session } = useAuth();
  const { beginRequest, endRequest, abortAll } = useAbortController();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const cachedBundle = getCachedEventRecap(eventId) ?? null;
  const [isLoading, setIsLoading] = useState(!cachedBundle);
  const [bundle, setBundle] = useState<EventRecapBundle | null>(cachedBundle);
  const [isTogglingVisibility, setIsTogglingVisibility] = useState(false);
  const [isVisibilitySheetOpen, setIsVisibilitySheetOpen] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareProgress, setShareProgress] = useState<number | null>(null);
  const isSharingRef = useRef(false);
  const captureTargetRef = useRef<View>(null);
  const [visibilitySheetHidesGroup, setVisibilitySheetHidesGroup] = useState(true);
  const slideCount = bundle?.slides.length ?? 0;
  const isOrganizer = getEventOrganizerStatus(event, session?.user.id) === 'organizer';

  useEffect(() => {
    if (!eventId) {
      setIsLoading(false);
      setBundle(null);
      return undefined;
    }
    const controller = beginRequest();
    void (async () => {
      const cached = getCachedEventRecap(eventId);
      if (cached) {
        setBundle(cached);
        setIsLoading(false);
      } else {
        setIsLoading(true);
      }
      try {
        const nextBundle = cached
          ? await eventRepository.fetchEventRecap(eventId, { signal: controller.signal })
          : await warmEventRecap(eventId, mediaCacheEpoch);
        if (controller.signal.aborted) {
          return;
        }
        if (nextBundle) {
          setBundle(nextBundle);
        } else if (!cached) {
          setBundle(null);
        }
      } catch (e) {
        if (!isAbortError(e) && !controller.signal.aborted && !cached) {
          setBundle(null);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
        endRequest(controller);
      }
    })();
    return () => {
      abortAll();
    };
  }, [abortAll, beginRequest, endRequest, eventId, mediaCacheEpoch, session]);

  const onFinish = useCallback(() => {
    goBack();
  }, [goBack]);

  const durationMsForIndex = useCallback(
    (index: number) => {
      const item = bundle?.slides[index];
      return item ? recapStoryDurationMs(item) : RECAP_CARD_MS;
    },
    [bundle],
  );

  const { currentIndex, progress, goPrev, goNext, pauseProgress, resumeProgress } =
    useEventStoriesViewer(slideCount, onFinish, durationMsForIndex);
  const {
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    blocksTapRef,
  } = useSwipeDownToClose(onFinish, currentIndex, !isSharing);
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

  const slide = bundle?.slides[currentIndex];
  const mediaProgress = shareProgress ?? progress;
  const backdropImageUrl =
    (slide ? recapBackdropImageUrl(slide, progress) : '') ||
    event?.coverImageUrl?.trim() ||
    undefined;
  const group: RecapGroupKey = slide?.group ?? 'gallery';
  const slideIds = bundle?.slides.map((item) => item.id) ?? [];
  const isGroupVisibleToGuests = bundle?.settings[group] ?? true;
  const tapStripTop = insets.top + 72;
  const bottomChromeHeight =
    isOrganizer && !isGroupVisibleToGuests
      ? EVENT_RECAP_HIDDEN_SECTION_BAR_HEIGHT
      : EVENT_RECAP_BOTTOM_CHROME_HEIGHT;
  const tapStripBottom = insets.bottom + bottomChromeHeight;

  useEffect(() => {
    if (slideCount <= 0) {
      return undefined;
    }
    pauseProgress();
    const id = setTimeout(() => {
      if (isSharingRef.current) {
        return;
      }
      resumeProgress();
    }, 500);
    return () => {
      clearTimeout(id);
    };
  }, [pauseProgress, resumeProgress, slideCount]);

  const onSharePress = useCallback(async () => {
    if (isSharingRef.current) {
      return;
    }
    pauseProgress();
    const frameCount = slide ? recapStoryFrameCount(slide) : 0;
    if (slide && frameCount > 0) {
      isSharingRef.current = true;
      setIsSharing(true);
      const shots: string[] = [];
      let videoUri = '';
      try {
        const urls = recapStoryFrameUrls(slide);
        if (urls.length > 0) {
          await Promise.all(urls.map((url) => ExpoImage.prefetch(url)));
        }
        if (!captureTargetRef.current) {
          throw new Error('recap_story_video_unavailable');
        }
        for (let index = 0; index < frameCount; index += 1) {
          setShareProgress(recapStoryFrameProgress(index, frameCount));
          await settleStoryFrame();
          shots.push(
            await captureRef(captureTargetRef, {
              format: 'jpg',
              quality: 0.92,
              result: 'tmpfile',
            }),
          );
        }
        setShareProgress(null);
        videoUri = await createRecapStoryVideo(shots, recapStoryFrameHoldMs(slide));
        if (!(await Sharing.isAvailableAsync())) {
          showShortUserMessage(t('recap.shareVideoError'));
          return;
        }
        await Sharing.shareAsync(videoUri, {
          mimeType: 'video/mp4',
          UTI: 'public.mpeg-4',
          dialogTitle: event?.title?.trim() || undefined,
        });
      } catch (error) {
        if (videoUri) {
          await deleteAsync(videoUri, { idempotent: true }).catch(() => undefined);
        }
        if (!isShareDismissed(error)) {
          showShortUserMessage(t('recap.shareVideoError'));
        }
      } finally {
        setShareProgress(null);
        await Promise.all(
          shots.map((uri) => deleteAsync(uri, { idempotent: true }).catch(() => undefined)),
        );
        isSharingRef.current = false;
        setIsSharing(false);
        resumeProgress();
      }
      return;
    }

    const title = event?.title?.trim() ?? '';
    const shareUrl = event?.shareUrl?.trim() ?? '';
    if (!shareUrl) {
      resumeProgress();
      return;
    }
    try {
      await Share.share(
        Platform.OS === 'ios'
          ? { title, url: shareUrl, message: title || undefined }
          : { title, message: [title, shareUrl].filter(Boolean).join('\n') },
      );
    } catch {
      // Native share can be cancelled.
    } finally {
      resumeProgress();
    }
  }, [event?.shareUrl, event?.title, pauseProgress, resumeProgress, slide, t]);

  const onOpenVisibilitySheet = useCallback(() => {
    if (!isOrganizer || isTogglingVisibility) {
      return;
    }
    pauseProgress();
    void analytics.trackEvent(analytics.events.modal_opened, {
      what: 'recap_section_visibility_modal',
      why: 'host_recap_settings',
      group,
      visible_to_guests: isGroupVisibleToGuests,
    });
    setIsVisibilitySheetOpen(true);
    setVisibilitySheetHidesGroup(isGroupVisibleToGuests);
  }, [group, isGroupVisibleToGuests, isOrganizer, isTogglingVisibility, pauseProgress]);

  const onCloseVisibilitySheet = useCallback(() => {
    if (isTogglingVisibility) {
      return;
    }
    void analytics.trackEvent(analytics.events.tap_close_modal, {
      what: 'recap_section_visibility_modal',
      why: 'user_dismiss',
    });
    void analytics.trackEvent(analytics.events.modal_closed, {
      what: 'recap_section_visibility_modal',
      why: 'user_action',
    });
    setIsVisibilitySheetOpen(false);
    resumeProgress();
  }, [isTogglingVisibility, resumeProgress]);

  const onConfirmVisibilitySheet = useCallback(() => {
    if (!bundle || !isOrganizer || isTogglingVisibility) {
      return;
    }
    const previous = bundle.settings;
    const nextSettings = toggleRecapGroup(previous, group);
    setBundle({ ...bundle, settings: nextSettings });
    setIsTogglingVisibility(true);
    setIsVisibilitySheetOpen(false);
    void analytics.trackEvent(analytics.events.toggle_option, {
      what: 'recap_section_visibility',
      why: 'host_recap_settings',
      group,
      visible_to_guests: nextSettings[group],
    });
    void analytics.trackEvent(analytics.events.modal_closed, {
      what: 'recap_section_visibility_modal',
      why: 'host_confirm',
    });
    void (async () => {
      const saved = await eventRepository.patchEventRecapSettings(eventId, nextSettings);
      if (!saved) {
        setBundle((current) => (current ? { ...current, settings: previous } : current));
        showShortUserMessage(t('recap.settingsError'));
      } else {
        setBundle((current) => (current ? { ...current, settings: saved } : current));
      }
      setIsTogglingVisibility(false);
      resumeProgress();
    })();
  }, [bundle, eventId, group, isOrganizer, isTogglingVisibility, resumeProgress, t]);

  return {
    insets,
    goBack,
    isLoading,
    bundle,
    slideCount,
    currentIndex,
    progress,
    mediaProgress,
    captureTargetRef,
    goPrev: onGoPrev,
    goNext: onGoNext,
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    slide,
    backdropImageUrl,
    slideIds,
    isOrganizer,
    isGroupVisibleToGuests,
    isTogglingVisibility,
    isVisibilitySheetOpen,
    visibilitySheetHidesGroup,
    tapStripTop,
    tapStripBottom,
    pauseProgress,
    resumeProgress,
    isSharing,
    onSharePress,
    onOpenVisibilitySheet,
    onCloseVisibilitySheet,
    onConfirmVisibilitySheet,
  };
}
