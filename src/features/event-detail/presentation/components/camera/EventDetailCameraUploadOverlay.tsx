import { AppImage, colors } from '@/src/ui';
import { ActivityIndicator, Platform, StyleSheet, Text, View } from 'react-native';

type Props = {
  /** Blurred backdrop; omitted for video-only uploads. */
  photoUri?: string;
  uploadingLabel: string;
};

export function EventDetailCameraUploadOverlay({ photoUri, uploadingLabel }: Props) {
  return (
    <>
      {photoUri ? (
        <AppImage
          source={{ uri: photoUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          blurRadius={Platform.OS === 'android' ? 18 : 35}
          accessibilityIgnoresInvertColors
        />
      ) : null}
      <View style={[styles.scrim, photoUri ? null : styles.scrimSolid]} />
      <View style={styles.center} pointerEvents="none">
        <ActivityIndicator size="large" color={colors.states.active} />
        <Text style={styles.label}>{uploadingLabel}</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay.black35,
    zIndex: 3,
  },
  scrimSolid: {
    backgroundColor: colors.overlay.black70,
  },
  center: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 4,
    gap: 14,
  },
  label: {
    color: colors.neutral.primary,
    fontSize: 17,
    fontWeight: '600',
  },
});
