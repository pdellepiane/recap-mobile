import { EVENT_RECAP_BOTTOM_CHROME_HEIGHT } from './EventRecapBottomChrome';
import { EventRecapMedia } from './EventRecapMedia';
import { recapGalleryBeat, type RecapPhoto } from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  photos: RecapPhoto[];
  progress: number;
};

function GalleryLayer({ photo, opacity }: { photo: RecapPhoto | undefined; opacity: number }) {
  if (!photo) {
    return null;
  }
  return (
    <View style={[styles.layer, { opacity }]} pointerEvents="none">
      <EventRecapMedia imageUrl={photo.imageUrl} recyclingKey={photo.id} />
    </View>
  );
}

function firstPhotoOpacity(beat: ReturnType<typeof recapGalleryBeat>): number {
  if (beat.evenIndex === 0) {
    return beat.evenOpacity;
  }
  if (beat.oddIndex === 0) {
    return beat.oddOpacity;
  }
  return 0;
}

/** One gallery story: highlight photos crossfade as the group bar fills. */
export function EventRecapGalleryStory({ photos, progress }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const beat = recapGalleryBeat(progress, photos.length);
  const even = photos[beat.evenIndex];
  const odd = photos[beat.oddIndex];
  const introOpacity = firstPhotoOpacity(beat);

  useEffect(() => {
    photos.forEach((photo) => {
      if (photo.imageUrl) {
        void ExpoImage.prefetch(photo.imageUrl);
      }
    });
  }, [photos]);

  return (
    <View style={styles.root}>
      <GalleryLayer photo={even} opacity={beat.evenOpacity} />
      {odd && (odd.id !== even?.id || beat.oddOpacity > 0) ? (
        <GalleryLayer photo={odd} opacity={beat.oddOpacity} />
      ) : null}
      {introOpacity > 0 ? (
        <View
          style={[styles.intro, { opacity: introOpacity, paddingBottom: insets.bottom + 28 }]}
          pointerEvents="none"
        >
          <LinearGradient
            colors={[colors.transparent.white, colors.overlay.black55]}
            style={styles.introScrim}
            pointerEvents="none"
          />
          <Text style={styles.introTitle}>{t('recap.galleryIntro')}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  layer: {
    ...StyleSheet.absoluteFillObject,
  },
  intro: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: EVENT_RECAP_BOTTOM_CHROME_HEIGHT,
    paddingHorizontal: 28,
    paddingTop: 72,
    justifyContent: 'flex-end',
  },
  introScrim: {
    ...StyleSheet.absoluteFillObject,
  },
  introTitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.extraBold,
    fontSize: 32,
    fontWeight: '800',
    textAlign: 'center',
  },
});
