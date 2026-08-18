import { EventDetailCameraPreviewFallback } from '@/src/features/event-detail/presentation/components/camera/EventDetailCameraPreviewFallback';
import { CameraPreviewErrorBoundary } from '@/src/ui/CameraPreviewErrorBoundary';
import { CameraView, type FlashMode } from 'expo-camera';
import { useCallback, useState } from 'react';
import { StyleSheet } from 'react-native';

type PreviewErrorLabels = {
  previewErrorTitle: string;
  previewErrorBody: string;
  previewRetryLabel: string;
};

type Props = PreviewErrorLabels & {
  facing: 'front' | 'back';
  flash: FlashMode;
  isActive: boolean;
  onCameraReady: () => void;
  onBarcodeScanned: (result: { data: string }) => void;
  onPreviewError?: () => void;
  onPreviewRecovered?: () => void;
};

/** expo-camera QR preview — mount only from {@link HomeQrScannerCaptureSection}. */
export function HomeQrScannerCamera({
  facing,
  flash,
  isActive,
  previewErrorTitle,
  previewErrorBody,
  previewRetryLabel,
  onCameraReady,
  onBarcodeScanned,
  onPreviewError,
  onPreviewRecovered,
}: Props) {
  const [cameraRemountKey, setCameraRemountKey] = useState(0);

  const retryPreview = useCallback(() => {
    setCameraRemountKey((value) => value + 1);
    onPreviewRecovered?.();
  }, [onPreviewRecovered]);

  return (
    <CameraPreviewErrorBoundary
      key={cameraRemountKey}
      onError={(error) => {
        console.error('QR scanner preview boundary error:', error);
        onPreviewError?.();
      }}
      fallback={(retry) => (
        <EventDetailCameraPreviewFallback
          title={previewErrorTitle}
          body={previewErrorBody}
          retryLabel={previewRetryLabel}
          onRetry={() => {
            retry();
            retryPreview();
          }}
        />
      )}
    >
      <CameraView
        style={styles.cameraFrame}
        facing={facing}
        flash={flash}
        active={isActive}
        onCameraReady={onCameraReady}
        onMountError={() => {
          onPreviewError?.();
        }}
        barcodeScannerSettings={{
          barcodeTypes: ['qr'],
        }}
        onBarcodeScanned={({ data }) => {
          if (data) {
            onBarcodeScanned({ data });
          }
        }}
      />
    </CameraPreviewErrorBoundary>
  );
}

const styles = StyleSheet.create({
  cameraFrame: {
    ...StyleSheet.absoluteFillObject,
  },
});
