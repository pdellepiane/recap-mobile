import { type EventMediaDraftItem, setEventMediaDraft } from '../../data/eventMediaDraft';
import { showEventMediaUploadErrorAlert } from '../../data/eventMediaUploadErrorMessage';
import { setPendingEventAlbumPhoto } from '../../data/pendingEventAlbumPhoto';
import { useEventDetailRoute } from '../context/EventDetailRouteContext';
import { type CameraCaptureHandle, usePhotoCaptureFlow } from './usePhotoCaptureFlow';
import { useUploadEventPhoto } from './useUploadEventPhoto';
import analytics from '@/src/core/analytics';
import { EVENT_MEDIA_BATCH_MAX_FILES } from '@/src/features/events/data/prepareEventMediaUploadFile';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showSuccessToast } from '@/src/ui';
import { useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';

function draftItemFromPickerAsset(
  asset: ImagePicker.ImagePickerAsset,
  index: number,
): EventMediaDraftItem {
  const isVideo = asset.type === 'video' || asset.mimeType?.startsWith('video/') === true;
  return {
    id: `${index}-${asset.assetId ?? asset.uri}`,
    kind: isVideo ? 'video' : 'photo',
    uri: asset.uri,
    mimeType: asset.mimeType,
    fileName: asset.fileName,
    fileSize: asset.fileSize,
    width: asset.width,
    height: asset.height,
    durationMs: isVideo && typeof asset.duration === 'number' ? asset.duration : null,
  };
}

type Params = {
  eventId: string;
};

/**
 * Event album camera: permissions, capture/preview state, upload, and navigation.
 */
export function useEventDetailCameraScreen({ eventId }: Params) {
  const { t } = useTranslation();
  const router = useRouter();
  const { goToEventMediaPreview } = useCoordinator();
  const { isLoading: isEventDetailLoading } = useEventDetailRoute();
  const cameraRef = useRef<CameraCaptureHandle>(null);
  const [permission, requestPermission] = useCameraPermissions();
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
    toggleFacing,
    capturePhoto,
    discardPreview,
    showCamera,
    showPreview,
  } = usePhotoCaptureFlow({
    galleryPermissionTitle: t('eventDetail.galleryPermissionTitle'),
    galleryPermissionMessage: t('eventDetail.galleryPermissionMessage'),
  });

  const closeScreen = useCallback(() => {
    router.back();
  }, [router]);

  const { isUploading, uploadPhoto } = useUploadEventPhoto({
    eventId,
  });

  /** True from opening the picker until its files are ready (iOS converts HEIC/HEVC after "Add"). */
  const [isPreparingSelection, setIsPreparingSelection] = useState(false);
  const preparingRef = useRef(false);

  /** Album gallery: photos and/or videos go to the preview screen (strip + video trim). */
  const openGallery = useCallback(async () => {
    if (selectedPhoto || preparingRef.current) {
      return;
    }
    void analytics.trackEvent(analytics.events.tap_open_gallery, {
      what: 'gallery_opened',
      why: 'user_photo_selection',
    });
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        t('eventDetail.galleryPermissionTitle'),
        t('eventDetail.galleryPermissionMessage'),
      );
      return;
    }
    preparingRef.current = true;
    setIsPreparingSelection(true);
    let result: ImagePicker.ImagePickerResult;
    try {
      result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsMultipleSelection: true,
        selectionLimit: EVENT_MEDIA_BATCH_MAX_FILES,
        orderedSelection: true,
        quality: 0.85,
        // iOS: HEIC → JPEG and HEVC → H.264 so every device can view the files.
        preferredAssetRepresentationMode:
          ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
      });
    } catch {
      showEventMediaUploadErrorAlert(null, t);
      return;
    } finally {
      preparingRef.current = false;
      setIsPreparingSelection(false);
    }
    if (result.canceled || !result.assets?.length) {
      return;
    }
    const items = result.assets.filter((asset) => asset?.uri).map(draftItemFromPickerAsset);
    if (items.length === 0) {
      return;
    }
    void analytics.trackEvent(analytics.events.tap_select_photo_from_gallery, {
      eventId,
      what: 'album_media_selected',
      why: 'user_photo_selection',
      count: items.length,
      videos: items.filter((item) => item.kind === 'video').length,
    });
    setEventMediaDraft(eventId, items);
    goToEventMediaPreview(eventId);
  }, [eventId, goToEventMediaPreview, selectedPhoto, t]);

  const handleAddPhoto = useCallback(async () => {
    if (!selectedPhoto) {
      return;
    }
    try {
      const upload = await uploadPhoto({
        fileUri: selectedPhoto.uri,
      });
      if (upload.ok) {
        setPendingEventAlbumPhoto(eventId, {
          uri: selectedPhoto.uri,
          width: selectedPhoto.width,
          height: selectedPhoto.height,
        });
        showSuccessToast(t('eventDetail.photoUploadSuccess'));
        router.back();
        return;
      }
      showEventMediaUploadErrorAlert(null, t);
    } catch (e) {
      showEventMediaUploadErrorAlert(e, t);
    }
  }, [eventId, router, selectedPhoto, t, uploadPhoto]);

  return {
    cameraRef,
    permission: { granted: permission?.granted ?? false },
    requestPermission,
    isEventDetailLoading,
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
    toggleFacing,
    capturePhoto,
    openGallery,
    discardPreview,
    showCamera,
    showPreview,
    closeScreen,
    isUploading,
    handleAddPhoto,
    isPreparingSelection,
  };
}
