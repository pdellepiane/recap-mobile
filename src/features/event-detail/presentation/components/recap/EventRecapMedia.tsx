import { useRecapPhotoPalette } from '../../hooks/useRecapPhotoPalette';
import { appendRemoteImageEpoch, useRemoteImageCacheEpoch } from '@/src/ui';
import { Image as ExpoImage } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useEffect, useMemo, useState } from 'react';
import { Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

type Props = {
  imageUrl?: string;
  recyclingKey?: string;
};

type PhotoFit = 'landscape' | 'story' | 'retrato';

/** 9:16 and taller fill the story. 4:5 / 3:4 sit in the center. */
const STORY_ASPECT = 9 / 16;
const STORY_ASPECT_SLACK = 0.05;

function photoFit(imageWidth: number, imageHeight: number): PhotoFit {
  const aspect = imageWidth / imageHeight;
  if (aspect >= 1) {
    return 'landscape';
  }
  if (aspect <= STORY_ASPECT + STORY_ASPECT_SLACK) {
    return 'story';
  }
  return 'retrato';
}

function fitContain(
  imageWidth: number,
  imageHeight: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  const aspect = imageWidth / imageHeight;
  const widthBound = { width: maxWidth, height: maxWidth / aspect };
  if (widthBound.height <= maxHeight) {
    return { width: Math.round(widthBound.width), height: Math.round(widthBound.height) };
  }
  return { width: Math.round(maxHeight * aspect), height: Math.round(maxHeight) };
}

function photoFrame(
  imageWidth: number,
  imageHeight: number,
  screenWidth: number,
  screenHeight: number,
): { width: number; height: number } {
  const aspect = imageWidth / imageHeight;
  const fit = photoFit(imageWidth, imageHeight);
  if (fit === 'landscape') {
    const height = Math.round(screenWidth / aspect);
    return { width: screenWidth, height: Math.min(height, screenHeight) };
  }
  if (fit === 'story') {
    return fitContain(imageWidth, imageHeight, screenWidth, screenHeight);
  }
  return fitContain(imageWidth, imageHeight, Math.round(screenWidth * 0.88), Math.round(screenHeight * 0.78));
}

/** Blurred backdrop plus the full photo — never cropped. */
export const EventRecapMedia = memo(function EventRecapMedia({ imageUrl, recyclingKey }: Props) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const mediaCacheEpoch = useRemoteImageCacheEpoch();
  const sourceUri = imageUrl ? appendRemoteImageEpoch(imageUrl, mediaCacheEpoch) : undefined;
  const source = sourceUri ? { uri: sourceUri } : undefined;
  const scrimColors = useRecapPhotoPalette(imageUrl);
  const [natural, setNatural] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    setNatural(null);
  }, [imageUrl, recyclingKey]);

  const frame = useMemo(() => {
    if (!natural) {
      return { width: screenW, height: screenH };
    }
    return photoFrame(natural.width, natural.height, screenW, screenH);
  }, [natural, screenH, screenW]);

  return (
    <View style={styles.root}>
      {source ? (
        <ExpoImage
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          blurRadius={Platform.OS === 'android' ? 22 : 48}
          recyclingKey={recyclingKey ? `${recyclingKey}-blur` : undefined}
          cachePolicy="memory-disk"
        />
      ) : null}
      <LinearGradient
        colors={scrimColors}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={styles.scrim}
        pointerEvents="none"
      />
      <View style={styles.photoSlot} pointerEvents="none">
        <ExpoImage
          source={source}
          style={[styles.photo, frame, { opacity: natural ? 1 : 0 }]}
          contentFit="contain"
          recyclingKey={recyclingKey}
          cachePolicy="memory-disk"
          onLoad={(event) => {
            const width = event.source?.width;
            const height = event.source?.height;
            if (!width || !height) {
              return;
            }
            setNatural({ width, height });
          }}
        />
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
  },
  photoSlot: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  photo: {
    backgroundColor: 'transparent',
  },
});
