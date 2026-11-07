import { usePhotoCaptureFlow } from '@/src/features/event-detail/presentation/hooks/usePhotoCaptureFlow';
import { attemptJoinEventByInvitationCode } from '@/src/features/home/presentation/utils/joinEventInvitationFeedback';
import { resolveQrScanTarget } from '@/src/navigation/resolveQrScanActionPath';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showShortUserMessage } from '@/src/ui';
import { useCameraPermissions } from 'expo-camera';
import type { TFunction } from 'i18next';
import { useCallback, useEffect, useRef } from 'react';

type Params = {
  t: TFunction;
};

const JOIN_SCAN_COOLDOWN_MS = 3000;

export function useHomeQrScannerScreen({ t }: Params) {
  const { goBack, goToEventDetail, goToPushRedirect, goToJoinEventCode } = useCoordinator();
  const [permission, requestPermission] = useCameraPermissions();
  const scanLockRef = useRef(false);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { cameraReady, onCameraReady, facing, flash, flashForCamera, toggleFlash, toggleFacing } =
    usePhotoCaptureFlow({
      galleryPermissionTitle: t('challenges.galleryPermissionTitle'),
      galleryPermissionMessage: t('challenges.galleryPermissionMessage'),
    });

  const releaseScanLockAfter = useCallback((delayMs: number) => {
    if (unlockTimerRef.current) {
      clearTimeout(unlockTimerRef.current);
    }
    unlockTimerRef.current = setTimeout(() => {
      scanLockRef.current = false;
      unlockTimerRef.current = null;
    }, delayMs);
  }, []);

  useEffect(
    () => () => {
      if (unlockTimerRef.current) {
        clearTimeout(unlockTimerRef.current);
      }
    },
    [],
  );

  const joinByInvitationCode = useCallback(
    async (invitationCode: string) => {
      const eventId = await attemptJoinEventByInvitationCode(invitationCode, t);
      if (!eventId) {
        releaseScanLockAfter(JOIN_SCAN_COOLDOWN_MS);
        return;
      }
      goBack();
      goToEventDetail(eventId);
    },
    [goBack, goToEventDetail, releaseScanLockAfter, t],
  );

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

      if (target.kind === 'join') {
        void joinByInvitationCode(target.invitationCode);
        return;
      }

      goBack();

      if (target.kind === 'action') {
        goToPushRedirect(target.actionPath);
        return;
      }

      goToEventDetail(target.eventId);
    },
    [cameraReady, goBack, goToEventDetail, goToPushRedirect, joinByInvitationCode, t],
  );

  return {
    permission: { granted: permission?.granted ?? false },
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
    onEnterCode: goToJoinEventCode,
  };
}
