import { EventMediaVideo } from '../EventMediaVideo';
import { EVENT_RECAP_BOTTOM_CHROME_HEIGHT } from './EventRecapBottomChrome';
import { EventRecapMedia } from './EventRecapMedia';
import {
  recapGalleryBeat,
  recapGalleryDurations,
  type RecapPhoto,
} from '@/src/features/event-detail/data/eventRecap';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  photos: RecapPhoto[];
  progress: number;
  /** Share export: videos show their thumbnail and every item gets the same beat. */
  capturing?: boolean;
  /** User is holding the story. */
  paused?: boolean;
  /** Current video is loading / buffering (freezes the progress bar). */
  onMediaWaiting?: (waiting: boolean) => void;
};

type LayerProps = {
  photo: RecapPhoto | undefined;
  opacity: number;
  isCurrent: boolean;
  capturing: boolean;
  paused: boolean;
  onMediaWaiting?: (waiting: boolean) => void;
};

function GalleryLayer({
  photo,
  opacity,
  isCurrent,
  capturing,
  paused,
  onMediaWaiting,
}: LayerProps) {
  if (!photo) {
    return null;
  }
  if (photo.videoUrl && !capturing) {
    const poster = photo.imageUrl.trim();
    return (
      <View style={[styles.layer, styles.videoLayer, { opacity }]} pointerEvents="none">
        {poster ? (
          <ExpoImage
            source={{ uri: poster }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            blurRadius={Platform.OS === 'android' ? 22 : 48}
            cachePolicy="memory-disk"
          />
        ) : null}
        <EventMediaVideo
          key={photo.id}
          uri={photo.videoUrl}
          posterUri={poster || undefined}
          playing={isCurrent && !paused}
          contentFit="contain"
          showLoadingIndicator={isCurrent}
          onWaitingChange={isCurrent ? onMediaWaiting : undefined}
        />
      </View>
    );
  }
  return (
    <View style={[styles.layer, { opacity }]} pointerEvents="none">
      <EventRecapMedia imageUrl={photo.imageUrl || undefined} recyclingKey={photo.id} />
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

/** One gallery story: highlight photos and videos crossfade as the group bar fills. */
export function EventRecapGalleryStory({
  photos,
  progress,
  capturing = false,
  paused = false,
  onMediaWaiting,
}: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const durations = useMemo(() => recapGalleryDurations(photos, capturing), [capturing, photos]);
  const beat = recapGalleryBeat(progress, photos.length, durations);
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

  const layer = (photo: RecapPhoto | undefined, index: number, opacity: number) => (
    <GalleryLayer
      photo={photo}
      opacity={opacity}
      isCurrent={index === beat.currentIndex}
      capturing={capturing}
      paused={paused}
      onMediaWaiting={onMediaWaiting}
    />
  );

  return (
    <View style={styles.root}>
      {layer(even, beat.evenIndex, beat.evenOpacity)}
      {odd && (odd.id !== even?.id || beat.oddOpacity > 0)
        ? layer(odd, beat.oddIndex, beat.oddOpacity)
        : null}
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
  videoLayer: {
    backgroundColor: '#000',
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
