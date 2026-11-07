import { HomeQrScannerCaptureSection } from '../components/HomeQrScannerCaptureSection';
import { HomeQrScannerOverlay } from '../components/HomeQrScannerOverlay';
import { useHomeQrScannerScreen } from '../hooks/useHomeQrScannerScreen';
import { EventDetailCameraPermissionView } from '@/src/features/event-detail/presentation/components/camera';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { StyleSheet, View } from 'react-native';

export function HomeQrScannerScreenPage() {
  const { t } = useTranslation();
  const {
    permission,
    requestPermission,
    onCameraReady,
    facing,
    flash,
    toggleFlash,
    toggleFacing,
    onBarcodeScanned,
    goBack,
    onEnterCode,
  } = useHomeQrScannerScreen({ t });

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
      <HomeQrScannerCaptureSection
        facing={facing}
        flash={flash}
        cameraOverlay={
          <HomeQrScannerOverlay
            title={t('home.qrScannerScanTitle')}
            body={t('home.qrScannerScanBody')}
          />
        }
        onBarcodeScanned={onBarcodeScanned}
        closeLabel={t('common.close')}
        previewErrorTitle={t('camera.openFailedTitle')}
        previewErrorBody={t('camera.openFailedGeneric')}
        previewRetryLabel={t('common.tryAgain')}
        flashOnLabel={t('common.flashOn')}
        flashOffLabel={t('common.flashOff')}
        switchCameraLabel={t('common.switchCamera')}
        enterCodeLabel={t('home.joinEventCodeScreenTitle')}
        onCameraReady={onCameraReady}
        onClose={goBack}
        onToggleFlash={toggleFlash}
        onToggleFacing={toggleFacing}
        onEnterCode={onEnterCode}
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
