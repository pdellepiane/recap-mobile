import { EventRecapMedia } from './EventRecapMedia';
import { recapGalleryBeat, type RecapPhoto } from '@/src/features/event-detail/data/eventRecap';
import { Image as ExpoImage } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

type Props = {
  photos: RecapPhoto[];
  progress: number;
};

function GalleryLayer({
  photo,
  opacity,
}: {
  photo: RecapPhoto | undefined;
  opacity: number;
}) {
  if (!photo) {
    return null;
  }
  return (
    <View style={[styles.layer, { opacity }]} pointerEvents="none">
      <EventRecapMedia imageUrl={photo.imageUrl} recyclingKey={photo.id} />
    </View>
  );
}

/** One gallery story: highlight photos crossfade as the group bar fills. */
export function EventRecapGalleryStory({ photos, progress }: Props) {
  const beat = recapGalleryBeat(progress, photos.length);
  const even = photos[beat.evenIndex];
  const odd = photos[beat.oddIndex];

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
});
