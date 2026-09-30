import { EventRecapFloatDecor } from './EventRecapFloatDecor';
import { images } from '@/src/assets/images';
import type { RecapChallengePhoto } from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { appendRemoteImageEpoch, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image as ExpoImage } from 'expo-image';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  challenge: RecapChallengePhoto;
  /** Shared video drops the chrome gap and shrinks the still so it stays in frame. */
  capturing?: boolean;
};

const PHOTO_TILT = '-8deg';

/** Purple photo-challenge recap — RETO chip, title, tilted winning photo. */
export function EventRecapChallengePhotoStory({ challenge, capturing = false }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenW, height: screenH } = useWindowDimensions();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const headline = challenge.question.trim() || challenge.title.trim();
  const rawUri = challenge.topPhotoUrls[0]?.trim() ?? '';
  const sourceUri = rawUri ? appendRemoteImageEpoch(rawUri, mediaCacheEpoch) : undefined;
  const paddingTop = capturing ? insets.top + 48 : insets.top + 88;
  const paddingBottom = capturing ? 16 : insets.bottom + 108;
  let photoW = Math.round(screenW * 0.78);
  let photoH = Math.round(photoW * 1.12);
  if (capturing) {
    const headerBlock = 200;
    const stageH = Math.max(180, screenH - paddingTop - paddingBottom - headerBlock);
    const maxH = Math.round(stageH / 1.08);
    photoW = Math.min(photoW, Math.round(maxH / 1.12));
    photoH = Math.round(photoW * 1.12);
  }

  return (
    <View style={[styles.root, { paddingTop, paddingBottom }]}>
      <EventRecapFloatDecor
        source={images.eventDetail.recapStories.challenges.photoBloom}
        style={styles.bloom}
        motion="driftXY"
        amplitude={6}
        durationMs={3400}
      />
      <EventRecapFloatDecor
        source={images.eventDetail.recapStories.challenges.photoSparkle}
        style={styles.sparkle}
        motion="driftX"
        amplitude={-7}
        durationMs={3200}
        delayMs={200}
      />

      <View style={[styles.headerCard, capturing ? styles.headerCardShare : null]}>
        <Image
          source={images.eventDetail.recapStories.challenges.photoBg}
          style={styles.headerBg}
          resizeMode="cover"
          accessibilityElementsHidden
        />
        <View style={styles.chip}>
          <Image
            source={images.eventDetail.recapStories.challenges.chipIcon}
            style={styles.chipIcon}
            resizeMode="contain"
            accessibilityElementsHidden
          />
          <Text style={styles.chipLabel}>{t('recap.retoChip')}</Text>
        </View>
        {headline ? (
          <Text style={styles.headline} numberOfLines={3}>
            {headline}
          </Text>
        ) : null}
      </View>

      <View style={styles.stage}>
        <EventRecapFloatDecor
          source={images.eventDetail.recapStories.challenges.photoDots}
          style={styles.dots}
          motion="driftY"
          amplitude={5}
          durationMs={3800}
          delayMs={140}
        />

        <View style={[styles.photoTilt, { width: photoW, height: photoH }]} collapsable={false}>
          <View style={styles.photoFrame}>
            {sourceUri ? (
              <ExpoImage
                source={{ uri: sourceUri }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                recyclingKey={challenge.id}
                cachePolicy="memory-disk"
              />
            ) : (
              <Text style={styles.empty}>{t('recap.challengeNoPhotos')}</Text>
            )}
          </View>
        </View>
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
  bloom: {
    position: 'absolute',
    left: -20,
    bottom: '20%',
    width: 132,
    height: 132,
    zIndex: 0,
  },
  sparkle: {
    position: 'absolute',
    right: -25,
    bottom: '22%',
    width: 118,
    height: 118,
    zIndex: 3,
  },
  headerCard: {
    overflow: 'hidden',
    marginHorizontal: 24,
    marginTop: 25,
    paddingBottom: 22,
    borderRadius: 16,
    backgroundColor: colors.brand[700],
    alignItems: 'center',
    minHeight: 145,
  },
  headerCardShare: {
    marginTop: 8,
  },
  headerBg: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 18,
  },
  chipIcon: {
    width: 16,
    height: 16,
    tintColor: colors.accent[400],
  },
  chipLabel: {
    color: colors.accent[400],
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  headline: {
    marginTop: 12,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 28,
    fontWeight: '500',
    lineHeight: 36,
    textAlign: 'center',
  },
  stage: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dots: {
    position: 'absolute',
    left: -38,
    top: '18%',
    width: 160,
    height: 86,
    zIndex: 2,
  },
  photoTilt: {
    transform: [{ rotate: PHOTO_TILT }],
    zIndex: 1,
  },
  photoFrame: {
    flex: 1,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: colors.brand[800],
    alignItems: 'center',
    justifyContent: 'center',
  },
  empty: {
    paddingHorizontal: 24,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
    textAlign: 'center',
    opacity: 0.8,
  },
});
