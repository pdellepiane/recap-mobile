import { usePhotoCaptureFlow } from '@/src/features/event-detail/presentation/hooks/usePhotoCaptureFlow';
import { resolveQrScanTarget } from '@/src/navigation/resolveQrScanActionPath';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showShortUserMessage } from '@/src/ui';
import { useCameraPermissions } from 'expo-camera';
import type { TFunction } from 'i18next';
import { useCallback, useRef } from 'react';

type Params = {
  t: TFunction;
};

export function useHomeQrScannerScreen({ t }: Params) {
  const { goBack, goToEventDetail, goToPushRedirect, goToJoinEventCodeFromQrScanner } =
    useCoordinator();
  const [permission, requestPermission] = useCameraPermissions();
  const scanLockRef = useRef(false);
  const { cameraReady, onCameraReady, facing, flash, flashForCamera, toggleFlash, toggleFacing } =
    usePhotoCaptureFlow({
      galleryPermissionTitle: t('challenges.galleryPermissionTitle'),
      galleryPermissionMessage: t('challenges.galleryPermissionMessage'),
    });

  const onBarcodeScanned = useCallback(
    ({ data }: { data: string }) => {
      if (!cameraReady || scanLockRef.current) {
        return;
      }

      const target = resolveQrScanTarget(data);
      if (!target) {
        showShortUserMessage(t('home.qrScannerUnsupported'));
        return;
      }

      scanLockRef.current = true;
      goBack();
      if (target.kind === 'action') {
        goToPushRedirect(target.actionPath);
        return;
      }
      goToEventDetail(target.eventId);
    },
    [cameraReady, goBack, goToEventDetail, goToPushRedirect, t],
  );

  const onEnterCodePress = useCallback(() => {
    goToJoinEventCodeFromQrScanner();
  }, [goToJoinEventCodeFromQrScanner]);

  return {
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
  };
}
