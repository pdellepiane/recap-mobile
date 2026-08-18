import { HomeQrScannerCamera } from './HomeQrScannerCamera';
import { HomeQrScannerControlsRow } from './HomeQrScannerControlsRow';
import { EventDetailCameraHeader } from '@/src/features/event-detail/presentation/components/camera/EventDetailCameraHeader';
import { colors } from '@/src/ui';
import type { FlashMode } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import { useCallback, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CAMERA_RADIUS = 28;

type Props = {
  facing: 'front' | 'back';
  flash: FlashMode;
  headerTitle: string;
  fallbackTitle: string;
  closeLabel: string;
  flashOnLabel: string;
  flashOffLabel: string;
  switchCameraLabel: string;
  previewErrorTitle: string;
  previewErrorBody: string;
  previewRetryLabel: string;
  cameraOverlay?: ReactNode;
  onCameraReady: () => void;
  onClose: () => void;
  onToggleFlash: () => void;
  onToggleFacing: () => void;
  onBarcodeScanned: (result: { data: string }) => void;
};

export function HomeQrScannerCaptureSection({
  facing,
  flash,
  headerTitle,
  fallbackTitle,
  closeLabel,
  flashOnLabel,
  flashOffLabel,
  switchCameraLabel,
  previewErrorTitle,
  previewErrorBody,
  previewRetryLabel,
  cameraOverlay,
  onCameraReady,
  onClose,
  onToggleFlash,
  onToggleFacing,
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

        <EventDetailCameraHeader
          showCamera
          eventTitle={headerTitle}
          onClose={onClose}
          onDiscardPreview={onClose}
          closeLabel={closeLabel}
          discardLabel={closeLabel}
          fallbackTitle={fallbackTitle}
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
    borderRadius: CAMERA_RADIUS,
    overflow: 'hidden',
    backgroundColor: colors.background.secondary,
  },
  cameraOverlaySlot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
});
