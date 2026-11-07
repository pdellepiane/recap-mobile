import { createEventRecapDemoSlides } from '../../data/createEventRecapDemo';
import { EVENT_RECAP_BOTTOM_CHROME_HEIGHT } from '@/src/features/event-detail/presentation/components/recap/EventRecapBottomChrome';
import { useEventStoriesViewer } from '@/src/features/event-detail/presentation/hooks/useEventStoriesViewer';
import { useSwipeDownToClose } from '@/src/features/event-detail/presentation/hooks/useSwipeDownToClose';
import {
  recapBackdropImageUrl,
  recapStoryDurationMs,
} from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** Plays every recap story with sample data. Share explains the real action. */
export function useCreateEventRecapDemo() {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { goBack } = useCoordinator();
  const slides = useMemo(
    () =>
      createEventRecapDemoSlides({
        honeymoonTitle: t('createEvent.demoHoneymoonTitle'),
        honeymoonQuestion: t('createEvent.demoHoneymoonQuestion'),
        optionJamaica: t('createEvent.demoOptionJamaica'),
        optionCancun: t('createEvent.demoOptionCancun'),
        optionParis: t('createEvent.demoOptionParis'),
        photoChallenge: t('createEvent.demoPhotoChallenge'),
        nicknames: t('createEvent.demoNicknames'),
      }),
    [t],
  );
  const captureTargetRef = useRef<View>(null);
  const [shareInfoVisible, setShareInfoVisible] = useState(false);

  const durationMsForIndex = useCallback(
    (index: number) => {
      const item = slides[index];
      return item ? recapStoryDurationMs(item) : 5500;
    },
    [slides],
  );

  const { currentIndex, progress, goPrev, goNext, pauseProgress, resumeProgress } =
    useEventStoriesViewer(slides.length, goBack, durationMsForIndex);
  const {
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    blocksTapRef,
  } = useSwipeDownToClose(goBack, currentIndex, true);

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

  useEffect(() => {
    pauseProgress();
    const id = setTimeout(() => {
      resumeProgress();
    }, 500);
    return () => {
      clearTimeout(id);
    };
  }, [pauseProgress, resumeProgress]);

  const onShare = useCallback(() => {
    pauseProgress();
    setShareInfoVisible(true);
  }, [pauseProgress]);

  const onCloseShareInfo = useCallback(() => {
    setShareInfoVisible(false);
    resumeProgress();
  }, [resumeProgress]);

  const slide = slides[currentIndex];
  const backdropImageUrl = slide ? recapBackdropImageUrl(slide, progress) || undefined : undefined;

  return {
    insets,
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    slide,
    backdropImageUrl,
    tapStripTop: insets.top + 72,
    tapStripBottom: insets.bottom + EVENT_RECAP_BOTTOM_CHROME_HEIGHT,
    slideIds: slides.map((item) => item.id),
    currentIndex,
    progress,
    captureTargetRef,
    onGoPrev,
    onGoNext,
    pauseProgress,
    resumeProgress,
    onClose: goBack,
    onShare,
    shareInfoVisible,
    onCloseShareInfo,
  };
}
