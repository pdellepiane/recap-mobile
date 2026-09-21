import { images } from '@/src/assets/images';
import type { RecapPhoto } from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { appendRemoteImageEpoch, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Image as ExpoImage } from 'expo-image';
import { Image, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  photo: RecapPhoto;
  isMostLiked: boolean;
};

const PHOTO_TILT = '-5deg';
const EMOJI_TILT = '1deg';

/** Designed “Las fotos favoritas” story — purple stage, tilted photo, likes card. */
export function EventRecapTopPhotosSlide({ photo, isMostLiked }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: screenW } = useWindowDimensions();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const sourceUri = photo.imageUrl
    ? appendRemoteImageEpoch(photo.imageUrl, mediaCacheEpoch)
    : undefined;
  const photoW = Math.round(screenW * 0.86);
  const photoH = Math.round(photoW * 0.88);

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + 92, paddingBottom: insets.bottom + 108 }]}
    >
      <Text style={styles.title} numberOfLines={2}>
        {t('recap.topFavoritesTitle')}
      </Text>

      <View style={styles.stage}>
        <Image
          source={images.eventDetail.recapStories.sparkle}
          style={styles.sparkle}
          resizeMode="contain"
          accessibilityElementsHidden
        />
        <Image
          source={images.eventDetail.recapStories.emoji}
          style={styles.emoji}
          resizeMode="contain"
          accessibilityElementsHidden
        />

        <View style={[styles.photoTilt, { width: photoW, height: photoH }]}>
          <View style={styles.photoFrame}>
            {sourceUri ? (
              <ExpoImage
                source={{ uri: sourceUri }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                recyclingKey={photo.id}
                cachePolicy="memory-disk"
              />
            ) : null}
          </View>
        </View>

        <View
          style={styles.likesCard}
          accessibilityRole="text"
          accessibilityLabel={`${t('recap.mostLiked')}. ${t('recap.likesCount', { count: photo.likes })}`}
        >
          <View style={styles.likesIconWrap}>
            <Ionicons name="heart-outline" size={26} color={colors.brand[600]} />
          </View>
          <View style={styles.likesCopy}>
            {isMostLiked ? <Text style={styles.likesKicker}>{t('recap.mostLiked')}</Text> : null}
            <Text style={styles.likesValue}>{t('recap.likesCount', { count: photo.likes })}</Text>
          </View>
        </View>

        <Image
          source={images.eventDetail.recapStories.circles}
          style={styles.circles}
          resizeMode="contain"
          accessibilityElementsHidden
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
    alignItems: 'center',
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
    transform: [{ rotate: EMOJI_TILT }],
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
  },
  likesCard: {
    position: 'absolute',
    left: 18,
    bottom: '12%',
    zIndex: 5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    paddingRight: 22,
    borderRadius: 24,
    backgroundColor: colors.neutral.primary,
    shadowColor: colors.neutral.onLime,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  likesIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.brand[200],
  },
  likesCopy: {
    justifyContent: 'center',
  },
  likesKicker: {
    color: colors.typography.subColor,
    fontFamily: fontFamilies.medium,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 18,
  },
  likesValue: {
    color: colors.neutral.onLime,
    fontFamily: fontFamilies.bold,
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 24,
    letterSpacing: -0.4,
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
