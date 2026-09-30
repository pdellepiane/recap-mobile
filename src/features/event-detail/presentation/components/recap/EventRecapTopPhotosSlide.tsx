import { useRecapTopPhotosCarousel } from '../../hooks/useRecapTopPhotosCarousel';
import { EventRecapFloatDecor } from './EventRecapFloatDecor';
import { EventRecapTopPhotosCarousel } from './EventRecapTopPhotosCarousel';
import { EventRecapTopPhotosLikesCard } from './EventRecapTopPhotosLikesCard';
import { images } from '@/src/assets/images';
import type { RecapPhoto } from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  photo: RecapPhoto;
  isMostLiked: boolean;
  /** False while share capture needs a settled frame. */
  animate?: boolean;
};

const EMOJI_TILT = '1deg';

/** Designed “Las fotos favoritas” story — purple stage, tilted photo, likes card. */
export function EventRecapTopPhotosSlide({ photo, isMostLiked, animate = true }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const photoW = Math.round(screenW * 0.86);
  const photoH = Math.round(photoW * 0.88);
  const {
    leading,
    incoming,
    outgoingX,
    incomingX,
    likesCardStyle,
    incomingLikesCountStyle,
    outgoingLikesCountStyle,
  } = useRecapTopPhotosCarousel(photo, isMostLiked, photoW, screenW, animate);

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + 92, paddingBottom: insets.bottom + 108 }]}
    >
      <Text style={styles.title} numberOfLines={2}>
        {t('recap.topFavoritesTitle')}
      </Text>
      <View style={styles.stage}>
        <EventRecapFloatDecor
          source={images.eventDetail.recapStories.sparkle}
          style={styles.sparkle}
          motion="driftX"
          amplitude={8}
          durationMs={3400}
        />
        <EventRecapFloatDecor
          source={images.eventDetail.recapStories.emoji}
          style={styles.emoji}
          motion="driftX"
          amplitude={-7}
          durationMs={3600}
          delayMs={180}
          rotate={EMOJI_TILT}
        />

        <EventRecapTopPhotosCarousel
          screenW={screenW}
          photoW={photoW}
          photoH={photoH}
          leading={leading}
          incoming={incoming}
          outgoingX={outgoingX}
          incomingX={incomingX}
        />

        <EventRecapTopPhotosLikesCard
          leading={leading}
          incoming={incoming}
          likesCardStyle={likesCardStyle}
          incomingLikesCountStyle={incomingLikesCountStyle}
          outgoingLikesCountStyle={outgoingLikesCountStyle}
        />

        <EventRecapFloatDecor
          source={images.eventDetail.recapStories.circles}
          style={styles.circles}
          motion="pulse"
          amplitude={0.045}
          durationMs={3000}
          delayMs={120}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: colors.brand[600],
  },
  title: {
    paddingHorizontal: 28,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 40,
    fontWeight: '700',
    lineHeight: 44,
    letterSpacing: -0.6,
  },
  stage: {
    flex: 1,
    width: '100%',
    alignItems: 'stretch',
    justifyContent: 'center',
  },

  sparkle: {
    position: 'absolute',
    left: -5,
    top: '14%',
    width: 94,
    height: 94,
    zIndex: 3,
  },
  emoji: {
    position: 'absolute',
    right: 20,
    top: '12%',
    width: 80,
    height: 80,
    zIndex: 4,
  },
  circles: {
    position: 'absolute',
    right: -28,
    bottom: '21%',
    width: 148,
    height: 78,
    zIndex: 2,
  },
});
