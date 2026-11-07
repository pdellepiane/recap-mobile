import {
  CREATE_EVENT_DEFAULT_MAP,
  staticMapImageUrl,
} from '@/src/features/create-event/data/searchPlaces';
import { AppImage, colors } from '@/src/ui';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

type Props = {
  latitude: number | null;
  longitude: number | null;
  style?: StyleProp<ViewStyle>;
};

export function CreateEventMap({ latitude, longitude, style }: Props) {
  const lat = latitude ?? CREATE_EVENT_DEFAULT_MAP.latitude;
  const lng = longitude ?? CREATE_EVENT_DEFAULT_MAP.longitude;
  const url = staticMapImageUrl(lat, lng);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [url]);

  const showImage = url != null && !failed;

  return (
    <View style={[styles.map, style]}>
      {showImage ? (
        <AppImage
          source={{ uri: url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          onError={() => setFailed(true)}
        />
      ) : (
        <MapFallback />
      )}
      <View style={styles.pin} pointerEvents="none">
        <Ionicons name="location" size={36} color={colors.brand[500]} />
      </View>
    </View>
  );
}

function MapFallback() {
  return (
    <View style={styles.fallback}>
      <View style={styles.park} />
      <View style={[styles.road, styles.roadH]} />
      <View style={[styles.road, styles.roadV]} />
      <View style={[styles.road, styles.roadDiagonal]} />
    </View>
  );
}

const styles = StyleSheet.create({
  map: {
    height: 220,
    borderRadius: 18,
    overflow: 'hidden',
    marginTop: 30,
    backgroundColor: colors.createEvent.mapCanvas,
  },
  pin: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  fallback: {
    flex: 1,
    backgroundColor: colors.createEvent.mapCanvas,
  },
  park: {
    position: 'absolute',
    left: 18,
    top: 28,
    width: 92,
    height: 70,
    borderRadius: 16,
    backgroundColor: colors.createEvent.mapPark,
  },
  road: {
    position: 'absolute',
    backgroundColor: colors.createEvent.mapRoad,
  },
  roadH: {
    left: 0,
    right: 0,
    top: 108,
    height: 14,
  },
  roadV: {
    top: 0,
    bottom: 0,
    left: 150,
    width: 12,
  },
  roadDiagonal: {
    width: 160,
    height: 10,
    top: 64,
    right: 10,
    transform: [{ rotate: '-28deg' }],
  },
});
