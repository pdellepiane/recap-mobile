import { showChallengeAnswerErrorAlert } from '../../data/challengeAnswerErrorMessage';
import { setChallengePhotoCompletionPreview } from '../../data/challengePhotoCompletionPreview';
import { getEventChallenges } from '../../data/eventChallenges';
import { showEventMediaUploadErrorAlert } from '../../data/eventMediaUploadErrorMessage';
import { type CameraCaptureHandle, usePhotoCaptureFlow } from './usePhotoCaptureFlow';
import { useUploadEventPhoto } from './useUploadEventPhoto';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCameraPermissions } from 'expo-camera';
import { useCallback, useMemo, useRef } from 'react';
import { Alert } from 'react-native';

type Params = {
  eventId: string;
  challengeId: string;
  challengeNumber?: number;
};

/**
 * Encapsulates challenge-photo camera flow: labels, capture/gallery handlers and answer submission.
 */
export function useEventChallengePhotoCameraScreen({
  eventId,
  challengeId,
  challengeNumber,
}: Params) {
  const { goBack, goToEventChallengePhotoCompleted } = useCoordinator();
  const { t } = useTranslation();
  const cameraRef = useRef<CameraCaptureHandle>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const { isUploading, uploadPhoto } = useUploadEventPhoto({
    eventId,
  });
  const {
    cameraReady,
    onCameraReady,
    facing,
    flash,
    flashForCamera,
    capturing,
    selectedPhoto,
    zoom,
    zoomChips,
    selectZoomChip,
    beginPinchZoom,
    updatePinchZoom,
    endPinchZoom,
    toggleFlash,
    capturePhoto,
    openGallery,
    discardPreview,
    showCamera,
    showPreview,
    toggleFacing,
  } = usePhotoCaptureFlow({
    galleryPermissionTitle: t('challenges.galleryPermissionTitle'),
    galleryPermissionMessage: t('challenges.galleryPermissionMessage'),
  });
  const selectedPhotoUri = selectedPhoto?.uri ?? null;

  const { challengeTitle, numberLabel, resolvedNumber, photoPointsFallback, isAlreadyAnswered } =
    useMemo(() => {
      const challenges = getEventChallenges(eventId);
      const challenge = challenges.find((r) => r.id === challengeId);
      const n = challenge?.number ?? challengeNumber ?? 1;
      return {
        challengeTitle: challenge?.title ?? t('challenges.photoIntroDefault'),
        numberLabel: t('challenges.challengeNumberLabel', { n }),
        resolvedNumber: n,
        photoPointsFallback: challenge?.points ?? 0,
        isAlreadyAnswered: challenge?.remoteCompletedPoints !== undefined,
      };
    }, [eventId, challengeId, challengeNumber, t]);

  const instructionParagraphs = useMemo(
    () =>
      challengeTitle
        .split(/\n+/)
        .map((s) => s.trim())
        .filter(Boolean),
    [challengeTitle],
  );

  const submitChallengePhoto = useCallback(async () => {
    if (!selectedPhotoUri || isAlreadyAnswered) {
      return;
    }

    void analytics.trackEvent(analytics.events.tap_submit_challenge, {
      what: 'photo_challenge_submitted',
      why: 'user_challenge_completion',
    });

    try {
      const upload = await uploadPhoto({
        fileUri: selectedPhotoUri,
      });
      if (!upload.ok || upload.mediaId == null) {
        showEventMediaUploadErrorAlert(null, t);
        return;
      }

      try {
        const answer = await eventRepository.submitEventChallengeAnswer(eventId, challengeId, {
          media_ids: [upload.mediaId],
        });
        if (!answer) {
          showChallengeAnswerErrorAlert(null, t);
          return;
        }

        discardPreview();
        setChallengePhotoCompletionPreview(selectedPhotoUri);
        goToEventChallengePhotoCompleted(
          eventId,
          challengeId,
          resolvedNumber,
          answer.points ?? photoPointsFallback,
        );
      } catch (e) {
        showChallengeAnswerErrorAlert(e, t);
      }
    } catch (e) {
      showEventMediaUploadErrorAlert(e, t);
    }
  }, [
    challengeId,
    discardPreview,
    eventId,
    goToEventChallengePhotoCompleted,
    isAlreadyAnswered,
    photoPointsFallback,
    resolvedNumber,
    selectedPhotoUri,
    t,
    uploadPhoto,
  ]);

  const showPreviewSharp = showPreview && !isUploading;

  const showInfoAlert = useCallback(() => {
    Alert.alert(t('challenges.photoInfoTitle'), t('challenges.photoInfoCameraBody'));
  }, [t]);

  const showPreviewInfoAlert = useCallback(() => {
    Alert.alert(t('challenges.photoInfoTitle'), t('challenges.photoInfoPreviewBody'));
  }, [t]);

  return {
    cameraRef,
    permission: { granted: permission?.granted ?? false },
    requestPermission,
    goBack,
    cameraReady,
    onCameraReady,
    facing,
    flash,
    flashForCamera,
    capturing,
    selectedPhotoUri,
    zoom,
    zoomChips,
    selectZoomChip,
    beginPinchZoom,
    updatePinchZoom,
    endPinchZoom,
    isUploading,
    numberLabel,
    instructionParagraphs,
    capturePhoto,
    toggleFlash,
    openGallery,
    discardPreview,
    submitChallengePhoto,
    showCamera,
    showPreviewSharp,
    showInfoAlert,
    showPreviewInfoAlert,
    toggleFacing,
  };
}
