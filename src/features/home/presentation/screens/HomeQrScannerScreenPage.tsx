import { useHomeQrScannerScreen } from '../hooks/useHomeQrScannerScreen';
import {
  EventDetailCameraCaptureSection,
  EventDetailCameraLoadingView,
  EventDetailCameraPermissionView,
} from '@/src/features/event-detail/presentation/components/camera';
import { EventDetailCameraQrOverlay } from '@/src/features/event-detail/presentation/components/camera/EventDetailCameraQrOverlay';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { CameraView } from 'expo-camera';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';

export function HomeQrScannerScreenPage() {
  const { t } = useTranslation();
  const cameraRef = useRef<InstanceType<typeof CameraView>>(null);
  const {
    permission,
    requestPermission,
    cameraReady,
    onCameraReady,
    facing,
    flash,
    flashForCamera,
    toggleFlash,
    toggleFacing,
    onBarcodeScanned,
    goBack,
  } = useHomeQrScannerScreen({ t });

  if (!permission) {
    return <EventDetailCameraLoadingView />;
  }

  if (!permission.granted) {
    return (
      <EventDetailCameraPermissionView
        bodyText={t('home.qrScannerPermissionMessage')}
        allowText={t('challenges.allowCamera')}
        backText={t('challenges.permissionBack')}
        onAllow={() => void requestPermission()}
        onBack={goBack}
      />
    );
  }

  return (
    <View style={styles.root}>
      <EventDetailCameraCaptureSection
        cameraRef={cameraRef}
        showCamera
        showPreview={false}
        facing={facing}
        flashForCamera={flashForCamera}
        flash={flash}
        cameraReady={cameraReady}
        capturing={true}
        headerTitle={t('home.qrScannerTitle')}
        fallbackTitle={t('home.qrScannerTitle')}
        cameraOverlay={
          <EventDetailCameraQrOverlay
            title={t('home.qrScannerScanTitle')}
            body={t('home.qrScannerScanBody')}
          />
        }
        onBarcodeScanned={onBarcodeScanned}
        closeLabel={t('common.close')}
        discardLabel={t('common.close')}
        flashOnLabel={t('common.flashOn')}
        flashOffLabel={t('common.flashOff')}
        takePictureLabel={t('common.takePicture')}
        switchCameraLabel={t('common.switchCamera')}
        openPhotoGalleryLabel={t('common.openPhotoGallery')}
        onCameraReady={onCameraReady}
        onClose={goBack}
        onDiscardPreview={goBack}
        onToggleFlash={toggleFlash}
        onToggleFacing={toggleFacing}
        onCapture={() => undefined}
        onOpenGallery={() => undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
});
