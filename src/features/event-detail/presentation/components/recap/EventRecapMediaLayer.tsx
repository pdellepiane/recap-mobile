import { EventRecapChallengeSlide } from './EventRecapChallengeSlide';
import { EventRecapGalleryStory } from './EventRecapGalleryStory';
import { EventRecapRankingSlide } from './EventRecapRankingSlide';
import { EventRecapTopPhotosSlide } from './EventRecapTopPhotosSlide';
import {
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
  onPauseProgress: () => void;
  onResumeProgress: () => void;
};

function RecapSlideBody({ slide, progress }: { slide: RecapSlide; progress: number }) {
  if (slide.kind === 'gallery') {
    return <EventRecapGalleryStory photos={slide.photos} progress={progress} />;
  }
  if (slide.kind === 'topPhotos') {
    const photoIndex = recapIndexFromProgress(progress, slide.photos.length);
    const photo = slide.photos[photoIndex];
    return photo ? <EventRecapTopPhotosSlide photo={photo} isMostLiked={photoIndex === 0} /> : null;
  }
  if (slide.kind === 'challenges') {
    const challengeIndex = recapIndexFromProgress(progress, slide.challenges.length);
    const challenge = slide.challenges[challengeIndex];
    return challenge ? (
      <EventRecapChallengeSlide challenge={challenge} index={challengeIndex} />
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
        <RecapSlideBody slide={slide} progress={progress} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  pressable: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: colors.background.primary,
  },
});
