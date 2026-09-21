import { appendRemoteImageEpoch, colors, useRemoteImageCacheEpoch } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';
import { Platform, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

type Props = {
  swipeStyle: object;
  frostStyle: object;
  imageUrl?: string;
};

/**
 * Frost behind the shrinking circle: expo-image blur (no native BlurView) plus a dark wash.
 */
export function EventRecapDimmer({ swipeStyle, frostStyle, imageUrl }: Props) {
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const uri = imageUrl?.trim()
    ? appendRemoteImageEpoch(imageUrl.trim(), mediaCacheEpoch)
    : undefined;

  return (
    <View style={styles.wrap} pointerEvents="none">
      {uri ? (
        <Animated.View style={[styles.frost, frostStyle]} pointerEvents="none">
          <ExpoImage
            source={{ uri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            blurRadius={Platform.OS === 'android' ? 32 : 56}
            cachePolicy="memory-disk"
          />
          <View style={styles.wash} />
        </Animated.View>
      ) : null}
      <Animated.View style={[styles.shade, swipeStyle]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 0,
  },
  frost: {
    ...StyleSheet.absoluteFillObject,
  },
  wash: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay.black45,
  },
  shade: {
    ...StyleSheet.absoluteFillObject,
  },
});
