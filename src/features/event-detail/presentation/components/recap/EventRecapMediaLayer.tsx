import { EventRecapBrandLogoOverlay } from './EventRecapBrandLogo';
import { EventRecapChallengeSlide } from './EventRecapChallengeSlide';
import { EventRecapGalleryStory } from './EventRecapGalleryStory';
import { EventRecapRankingSlide } from './EventRecapRankingSlide';
import { EventRecapTopPhotosSlide } from './EventRecapTopPhotosSlide';
import {
  RECAP_SHARE_SETTLE_MS,
  recapIndexFromProgress,
  type RecapSlide,
} from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import type { RefObject } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

type Props = {
  slide: RecapSlide;
  progress: number;
  captureTargetRef: RefObject<View | null>;
  includeBrandLogo?: boolean;
  /** Share export is screenshotting beats; entrance motion waits for the first shot. */
  capturing?: boolean;
  /** True after share progress starts, just before the recorder rolls. */
  sharePlayback?: boolean;
  topInset?: number;
  onPauseProgress: () => void;
  onResumeProgress: () => void;
};

function RecapSlideBody({
  slide,
  progress,
  capturing,
  sharePlayback,
}: {
  slide: RecapSlide;
  progress: number;
  capturing: boolean;
  sharePlayback: boolean;
}) {
  if (slide.kind === 'gallery') {
    return <EventRecapGalleryStory photos={slide.photos} progress={progress} />;
  }
  if (slide.kind === 'topPhotos') {
    const photoIndex = recapIndexFromProgress(progress, slide.photos.length);
    const photo = slide.photos[photoIndex];
    return photo ? <EventRecapTopPhotosSlide photo={photo} isMostLiked={photoIndex === 0} /> : null;
  }
  if (slide.kind === 'challenges') {
    const frameIndex = recapIndexFromProgress(progress, slide.frames.length);
    const frame = slide.frames[frameIndex];
    return frame ? (
      <EventRecapChallengeSlide
        key={capturing ? `${frame.key}-share` : frame.key}
        frame={frame}
        index={frameIndex}
        capturing={capturing}
        startDelayMs={shareStartDelayMs(capturing, sharePlayback)}
      />
    ) : null;
  }
  const ranking = slide.rankings;
  return ranking.length > 0 ? <EventRecapRankingSlide rankings={ranking} /> : null;
}

/** Group story stage: enter rise/scale, swipe-down morph, hold-to-pause. */
export function EventRecapMediaLayer({
  slide,
  progress,
  captureTargetRef,
  includeBrandLogo = false,
  capturing = false,
  sharePlayback = false,
  topInset = 0,
  onPauseProgress,
  onResumeProgress,
}: Props) {
  const { t } = useTranslation();

  return (
    <View ref={captureTargetRef} collapsable={false} style={styles.pressable}>
      <Pressable
        style={StyleSheet.absoluteFill}
        onPressIn={onPauseProgress}
        onPressOut={onResumeProgress}
        accessibilityRole="button"
        accessibilityLabel={t('recap.holdToPause')}
      >
        <RecapSlideBody
          slide={slide}
          progress={progress}
          capturing={capturing}
          sharePlayback={sharePlayback}
        />
      </Pressable>
      {includeBrandLogo ? (
        <EventRecapBrandLogoOverlay
          group={slide.group}
          light={slide.kind === 'ranking'}
          topInset={topInset}
        />
      ) : null}
    </View>
  );
}

/** Hold challenge motion until the recorder is about to start, then let it play into the video. */
function shareStartDelayMs(capturing: boolean, sharePlayback: boolean): number {
  if (!capturing) {
    return 0;
  }
  return sharePlayback ? RECAP_SHARE_SETTLE_MS : 30_000;
}

const styles = StyleSheet.create({
  pressable: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: colors.background.primary,
  },
});
