import type {
  RecapTopPhotoBeat,
  RecapTopPhotoLeading,
} from '../../hooks/useRecapTopPhotosCarousel';
import type { RecapPhoto } from '@/src/features/event-detail/data/eventRecap';
import { appendRemoteImageEpoch, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';
import { Animated as RNAnimated, StyleSheet, View } from 'react-native';

type Props = {
  screenW: number;
  photoW: number;
  photoH: number;
  leading: RecapTopPhotoLeading;
  incoming: RecapTopPhotoBeat;
  outgoingX: RNAnimated.Value;
  incomingX: RNAnimated.Value;
};

const PHOTO_TILT = '-5deg';

function TopPhotoFrame({ photo }: { photo: RecapPhoto }) {
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const sourceUri = photo.imageUrl
    ? appendRemoteImageEpoch(photo.imageUrl, mediaCacheEpoch)
    : undefined;

  return (
    <View style={styles.photoFrame}>
      <View style={styles.photoTilt}>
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
  );
}

/** Full-width stage. Stills rest centered and leave through the screen edges. */
export function EventRecapTopPhotosCarousel({
  screenW,
  photoW,
  photoH,
  leading,
  incoming,
  outgoingX,
  incomingX,
}: Props) {
  const outgoing = leading.kind === 'photo' ? leading.beat : null;
  const cell = { width: photoW, height: photoH };

  return (
    <View style={[styles.photoWindow, { width: screenW, height: photoH }]} collapsable={false}>
      {outgoing ? (
        <RNAnimated.View
          key={outgoing.photo.id}
          pointerEvents="none"
          style={[styles.photoCell, cell, { left: outgoingX }]}
        >
          <TopPhotoFrame photo={outgoing.photo} />
        </RNAnimated.View>
      ) : null}
      <RNAnimated.View
        key={incoming.photo.id}
        style={[styles.photoCell, cell, { left: incomingX }]}
      >
        <TopPhotoFrame photo={incoming.photo} />
      </RNAnimated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  photoWindow: {
    overflow: 'hidden',
    zIndex: 1,
  },
  photoCell: {
    position: 'absolute',
    top: 0,
    overflow: 'hidden',
    borderRadius: 22,
  },
  photoFrame: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    backgroundColor: colors.brand[800],
  },
  photoTilt: {
    ...StyleSheet.absoluteFillObject,
    transform: [{ rotate: PHOTO_TILT }, { scale: 1.12 }],
  },
});
