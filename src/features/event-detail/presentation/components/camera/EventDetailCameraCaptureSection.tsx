import type { CameraCaptureHandle, CameraFlashMode } from '../../hooks/usePhotoCaptureFlow';
import { EventDetailCameraControlsRow } from './EventDetailCameraControlsRow';
import { EventDetailCameraGalleryButton } from './EventDetailCameraGalleryButton';
import { EventDetailCameraHeader } from './EventDetailCameraHeader';
import { EventDetailCameraPreviewFallback } from './EventDetailCameraPreviewFallback';
import { EventDetailCameraUploadOverlay } from './EventDetailCameraUploadOverlay';
import { EventDetailCameraZoomControls } from './EventDetailCameraZoomControls';
import type { CameraZoomChip } from './cameraZoomChips';
import { colors } from '@/src/ui';
import { CameraPreviewErrorBoundary } from '@/src/ui/CameraPreviewErrorBoundary';
import { useIsFocused } from '@react-navigation/native';
import { CameraView, type FlashMode } from 'expo-camera';
import { Image } from 'expo-image';
import { forwardRef, useCallback, useMemo, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';

const CAMERA_RADIUS = 28;

type Props = {
  showCamera: boolean;
  showPreview: boolean;
  selectedPhotoUri?: string;
  facing: 'front' | 'back';
  flashForCamera: CameraFlashMode;
  flash: CameraFlashMode;
  cameraReady: boolean;
  capturing: boolean;
  zoom?: number;
  zoomChips?: CameraZoomChip[];
  eventTitle?: string;
  headerTitle?: string;
  /** Optional right-side content in the header row (e.g. info button). */
  headerRight?: ReactNode;
  /** Optional overlay rendered over live camera mode (e.g. instructions). */
  cameraOverlay?: ReactNode;
  /** Optional content rendered over preview mode. */
  previewOverlay?: ReactNode;
  /** Optional preview footer pinned to bottom-right inside camera card. */
  previewFooter?: ReactNode;
  /** When true and `selectedPhotoUri` is set, shows the default upload scrim (unless `stageOverlay` is passed). */
  isUploading?: boolean;
  uploadingLabel?: string;
  /** Optional full-card overlay rendered last instead of the default upload overlay. */
  stageOverlay?: ReactNode;
  closeLabel: string;
  discardLabel: string;
  fallbackTitle: string;
  flashOnLabel: string;
  flashOffLabel: string;
  takePictureLabel: string;
  switchCameraLabel: string;
  openPhotoGalleryLabel: string;
  previewErrorTitle: string;
  previewErrorBody: string;
  previewRetryLabel: string;
  onCameraReady: () => void;
  onClose: () => void;
  onDiscardPreview: () => void;
  onToggleFlash: () => void;
  onToggleFacing: () => void;
  onCapture: () => void;
  onSelectZoomChip?: (chip: CameraZoomChip) => void;
  onPinchZoomBegin?: () => void;
  onPinchZoomUpdate?: (scale: number) => void;
  onPinchZoomEnd?: () => void;
  /** Omit to hide the photo-library button. */
  onOpenGallery?: () => void;
};

export const EventDetailCameraCaptureSection = forwardRef<CameraCaptureHandle, Props>(
  function EventDetailCameraCaptureSection(
    {
      showCamera,
      showPreview,
      selectedPhotoUri,
      facing,
      flashForCamera,
      flash,
      cameraReady,
      capturing,
      zoom = 0,
      zoomChips = [],
      eventTitle,
      headerTitle,
      headerRight,
      cameraOverlay,
      previewOverlay,
      previewFooter,
      isUploading = false,
      uploadingLabel,
      stageOverlay,
      closeLabel,
      discardLabel,
      fallbackTitle,
      flashOnLabel,
      flashOffLabel,
      takePictureLabel,
      switchCameraLabel,
      openPhotoGalleryLabel,
      previewErrorTitle,
      previewErrorBody,
      previewRetryLabel,
      onCameraReady,
      onClose,
      onDiscardPreview,
      onToggleFlash,
      onToggleFacing,
      onCapture,
      onSelectZoomChip,
      onPinchZoomBegin,
      onPinchZoomUpdate,
      onPinchZoomEnd,
      onOpenGallery,
    },
    ref,
  ) {
    const isFocused = useIsFocused();
    const [cameraPreviewFailed, setCameraPreviewFailed] = useState(false);
    const [cameraRemountKey, setCameraRemountKey] = useState(0);
    const zoomEnabled = showCamera && Boolean(onSelectZoomChip);
    const isActive = isFocused && showCamera;
    const cameraControlsReady = cameraReady && !cameraPreviewFailed;

    const onPreviewError = useCallback(() => {
      setCameraPreviewFailed(true);
    }, []);

    const onPreviewRecovered = useCallback(() => {
      setCameraPreviewFailed(false);
      setCameraRemountKey((value) => value + 1);
    }, []);

    const resolvedStageOverlay =
      stageOverlay ??
      (isUploading && selectedPhotoUri && uploadingLabel ? (
        <EventDetailCameraUploadOverlay
          photoUri={selectedPhotoUri}
          uploadingLabel={uploadingLabel}
        />
      ) : null);

    const pinchGesture = useMemo(() => {
      if (!zoomEnabled) {
        return Gesture.Manual();
      }
      return Gesture.Pinch()
        .runOnJS(true)
        .onBegin(() => {
          onPinchZoomBegin?.();
        })
        .onUpdate((event) => {
          onPinchZoomUpdate?.(event.scale);
        })
        .onEnd(() => {
          onPinchZoomEnd?.();
        })
        .onFinalize(() => {
          onPinchZoomEnd?.();
        });
    }, [onPinchZoomBegin, onPinchZoomEnd, onPinchZoomUpdate, zoomEnabled]);

    const cameraView = (
      <CameraView
        ref={ref}
        style={styles.cameraFrame}
        facing={facing}
        flash={flashForCamera as FlashMode}
        zoom={zoom}
        responsiveOrientationWhenOrientationLocked
        active={isActive}
        onCameraReady={onCameraReady}
        onMountError={() => {
          onPreviewError();
        }}
      />
    );

    const cameraPreview = !showCamera ? null : (
      <CameraPreviewErrorBoundary
        key={cameraRemountKey}
        onError={(error) => {
          console.error('Camera preview boundary error:', error);
          onPreviewError();
        }}
        fallback={(retry) => (
          <EventDetailCameraPreviewFallback
            title={previewErrorTitle}
            body={previewErrorBody}
            retryLabel={previewRetryLabel}
            onRetry={() => {
              retry();
              onPreviewRecovered();
            }}
          />
        )}
      >
        {zoomEnabled ? (
          <GestureDetector gesture={pinchGesture}>
            <View style={styles.cameraFrame}>{cameraView}</View>
          </GestureDetector>
        ) : (
          cameraView
        )}
      </CameraPreviewErrorBoundary>
    );

    return (
      <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
        <View style={styles.cameraCard}>
          {cameraPreview}

          {showPreview && selectedPhotoUri ? (
            <Image
              source={{ uri: selectedPhotoUri }}
              style={styles.cameraFrame}
              contentFit="contain"
            />
          ) : null}

          <EventDetailCameraHeader
            showCamera={showCamera}
            eventTitle={headerTitle ?? eventTitle}
            onClose={onClose}
            onDiscardPreview={onDiscardPreview}
            closeLabel={closeLabel}
            discardLabel={discardLabel}
            fallbackTitle={fallbackTitle}
          />
          {headerRight ? <View style={styles.headerRightSlot}>{headerRight}</View> : null}

          {showCamera && cameraOverlay && !cameraPreviewFailed ? (
            <View style={styles.cameraOverlaySlot} pointerEvents="box-none">
              {cameraOverlay}
            </View>
          ) : null}

          {showPreview && previewOverlay ? (
            <View style={styles.previewOverlaySlot} pointerEvents="box-none">
              {previewOverlay}
            </View>
          ) : null}

          {showPreview && previewFooter ? (
            <View style={styles.previewFooterSlot} pointerEvents="box-none">
              {previewFooter}
            </View>
          ) : null}

          {zoomEnabled && onSelectZoomChip ? (
            <EventDetailCameraZoomControls
              chips={zoomChips}
              zoom={zoom}
              onSelectChip={onSelectZoomChip}
            />
          ) : null}

          {showCamera && (
            <EventDetailCameraControlsRow
              flash={flash}
              flashAvailable={facing === 'back'}
              cameraReady={cameraControlsReady}
              capturing={capturing}
              flashOnLabel={flashOnLabel}
              flashOffLabel={flashOffLabel}
              takePictureLabel={takePictureLabel}
              switchCameraLabel={switchCameraLabel}
              onToggleFlash={onToggleFlash}
              onToggleFacing={onToggleFacing}
              onCapture={onCapture}
            />
          )}

          {resolvedStageOverlay ? (
            <View style={styles.stageOverlaySlot} pointerEvents="box-none">
              {resolvedStageOverlay}
            </View>
          ) : null}
        </View>

        {showCamera && onOpenGallery ? (
          <EventDetailCameraGalleryButton
            openPhotoGalleryLabel={openPhotoGalleryLabel}
            onOpenGallery={onOpenGallery}
          />
        ) : null}
      </SafeAreaView>
    );
  },
);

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
  cameraFrame: {
    ...StyleSheet.absoluteFillObject,
  },
  headerRightSlot: {
    position: 'absolute',
    top: 30,
    right: 30,
    zIndex: 4,
  },
  cameraOverlaySlot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  previewOverlaySlot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
  },
  previewFooterSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 18,
    zIndex: 4,
    alignItems: 'flex-end',
    paddingHorizontal: 18,
  },
  stageOverlaySlot: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 5,
  },
});
