import { HomeQrScannerCamera } from './HomeQrScannerCamera';
import { HomeQrScannerControlsRow } from './HomeQrScannerControlsRow';
import { images } from '@/src/assets/images';
import { CloseButton, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import type { FlashMode } from 'expo-camera';
import { useCallback, useState, type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CAMERA_RADIUS = 32;

type Props = {
  facing: 'front' | 'back';
  flash: FlashMode;
  closeLabel: string;
  flashOnLabel: string;
  flashOffLabel: string;
  switchCameraLabel: string;
  previewErrorTitle: string;
  previewErrorBody: string;
  previewRetryLabel: string;
  enterCodeLabel: string;
  cameraOverlay?: ReactNode;
  onCameraReady: () => void;
  onClose: () => void;
  onToggleFlash: () => void;
  onToggleFacing: () => void;
  onEnterCode: () => void;
  onBarcodeScanned: (result: { data: string }) => void;
};

export function HomeQrScannerCaptureSection({
  facing,
  flash,
  closeLabel,
  flashOnLabel,
  flashOffLabel,
  switchCameraLabel,
  previewErrorTitle,
  previewErrorBody,
  previewRetryLabel,
  enterCodeLabel,
  cameraOverlay,
  onCameraReady,
  onClose,
  onToggleFlash,
  onToggleFacing,
  onEnterCode,
  onBarcodeScanned,
}: Props) {
  const isFocused = useIsFocused();
  const [cameraPreviewFailed, setCameraPreviewFailed] = useState(false);

  const onPreviewError = useCallback(() => {
    setCameraPreviewFailed(true);
  }, []);

  const onPreviewRecovered = useCallback(() => {
    setCameraPreviewFailed(false);
  }, []);

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.cameraCard}>
        <HomeQrScannerCamera
          facing={facing}
          flash={flash}
          isActive={isFocused}
          previewErrorTitle={previewErrorTitle}
          previewErrorBody={previewErrorBody}
          previewRetryLabel={previewRetryLabel}
          onCameraReady={onCameraReady}
          onBarcodeScanned={onBarcodeScanned}
          onPreviewError={onPreviewError}
          onPreviewRecovered={onPreviewRecovered}
        />

        <CloseButton
          onPress={onClose}
          accessibilityLabel={closeLabel}
          hitSlop={10}
          style={styles.closeBtn}
        />

        {cameraOverlay && !cameraPreviewFailed ? (
          <View style={styles.cameraOverlaySlot} pointerEvents="box-none">
            {cameraOverlay}
          </View>
        ) : null}

        <HomeQrScannerControlsRow
          flash={flash}
          flashAvailable={facing === 'back'}
          flashOnLabel={flashOnLabel}
          flashOffLabel={flashOffLabel}
          switchCameraLabel={switchCameraLabel}
          onToggleFlash={onToggleFlash}
          onToggleFacing={onToggleFacing}
        />
      </View>

      <Pressable
        onPress={onEnterCode}
        accessibilityRole="button"
        accessibilityLabel={enterCodeLabel}
        style={({ pressed }) => [styles.codePill, pressed && styles.pressed]}
      >
        <View style={styles.codeIcon}>
          <Image source={images.home.invitationCodeMark} style={styles.codeMark} resizeMode="contain" />
        </View>
        <Text style={styles.codeLabel}>{enterCodeLabel}</Text>
        <Ionicons name="chevron-forward" size={24} color={colors.neutral.primary} />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  cameraCard: {
    flex: 1,
    marginTop: 4,
    borderRadius: CAMERA_RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.background.secondary,
  },
  cameraOverlaySlot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  closeBtn: {
    position: 'absolute',
    top: 24,
    left: 24,
    backgroundColor: colors.transparent.white,
  },
  codePill: {
    marginTop: 40,
    marginBottom: 4,
    marginHorizontal: 28,
    minHeight: 72,
    borderRadius: 16,
    backgroundColor: colors.background.tertiary,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  codeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeMark: {
    width: 18,
    height: 18,
  },
  codeLabel: {
    flex: 1,
    color: colors.neutral.primary,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
    fontFamily: fontFamilies.signikaRegular,
  },
  pressed: {
    opacity: 0.88,
  },
});
