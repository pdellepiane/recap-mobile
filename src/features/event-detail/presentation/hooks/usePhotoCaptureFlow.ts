import {
  clampExpoZoom,
  easeOutCubic,
  PINCH_ZOOM_STEP_GAIN,
  resolveZoomChips,
  ZOOM_CHIP_ANIMATION_MS,
  type CameraZoomChip,
} from '../components/camera/cameraZoomChips';
import { CameraView, type FlashMode } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { type RefObject } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert } from 'react-native';

export type CapturedPhotoAsset = {
  uri: string;
  width?: number;
  height?: number;
};

export type CameraFlashMode = FlashMode;

export type CameraCaptureHandle = InstanceType<typeof CameraView>;

type Params = {
  galleryPermissionTitle: string;
  galleryPermissionMessage: string;
};

/**
 * Shared photo capture state for custom camera screens (expo-camera).
 */
export function usePhotoCaptureFlow({ galleryPermissionTitle, galleryPermissionMessage }: Params) {
  const [cameraReady, setCameraReady] = useState(false);
  const [facing, setFacing] = useState<'front' | 'back'>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [capturing, setCapturing] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<CapturedPhotoAsset | null>(null);
  /** expo-camera normalized zoom (0 = widest, 1 = max). */
  const [zoom, setZoomState] = useState(0);
  const zoomRef = useRef(0);
  const zoomAnimationFrameRef = useRef<number | null>(null);
  const pinchScaleRef = useRef(1);

  const zoomChips = useMemo(() => resolveZoomChips(), []);

  const applyZoom = useCallback((value: number) => {
    const next = clampExpoZoom(value);
    zoomRef.current = next;
    setZoomState(next);
  }, []);

  const cancelZoomAnimation = useCallback(() => {
    if (zoomAnimationFrameRef.current != null) {
      cancelAnimationFrame(zoomAnimationFrameRef.current);
      zoomAnimationFrameRef.current = null;
    }
  }, []);

  const animateZoomTo = useCallback(
    (target: number, durationMs = ZOOM_CHIP_ANIMATION_MS) => {
      cancelZoomAnimation();
      const from = zoomRef.current;
      const to = clampExpoZoom(target);
      if (Math.abs(to - from) < 0.002) {
        applyZoom(to);
        return;
      }

      const startedAt = performance.now();
      const tick = (now: number) => {
        const progress = easeOutCubic(Math.min(1, (now - startedAt) / durationMs));
        applyZoom(from + (to - from) * progress);
        if (progress < 1) {
          zoomAnimationFrameRef.current = requestAnimationFrame(tick);
        } else {
          zoomAnimationFrameRef.current = null;
        }
      };
      zoomAnimationFrameRef.current = requestAnimationFrame(tick);
    },
    [applyZoom, cancelZoomAnimation],
  );

  const selectZoomChip = useCallback(
    (chip: CameraZoomChip) => {
      animateZoomTo(chip.zoom);
    },
    [animateZoomTo],
  );

  const flashForCamera: FlashMode = flash === 'on' ? 'on' : 'off';

  const beginCapture = useCallback(() => {
    if (!cameraReady || capturing || selectedPhoto) {
      return false;
    }
    setCapturing(true);
    return true;
  }, [cameraReady, capturing, selectedPhoto]);

  const endCapture = useCallback(() => {
    setCapturing(false);
  }, []);

  const toggleFlash = useCallback(() => {
    setFlash((value) => (value === 'on' ? 'off' : 'on'));
  }, []);

  const toggleFacing = useCallback(() => {
    setFacing((value) => {
      const nextFacing = value === 'back' ? 'front' : 'back';
      if (nextFacing === 'front') {
        setFlash('off');
      }
      return nextFacing;
    });
    cancelZoomAnimation();
    applyZoom(0);
  }, [applyZoom, cancelZoomAnimation]);

  const beginPinchZoom = useCallback(() => {
    cancelZoomAnimation();
    pinchScaleRef.current = 1;
  }, [cancelZoomAnimation]);

  const updatePinchZoom = useCallback(
    (scale: number) => {
      const prevScale = pinchScaleRef.current;
      pinchScaleRef.current = scale;
      if (prevScale <= 0) {
        return;
      }
      const step = (scale / prevScale - 1) * PINCH_ZOOM_STEP_GAIN;
      applyZoom(zoomRef.current + step);
    },
    [applyZoom],
  );

  const endPinchZoom = useCallback(() => {
    pinchScaleRef.current = 1;
  }, []);

  useEffect(() => {
    return () => {
      cancelZoomAnimation();
    };
  }, [cancelZoomAnimation]);

  const handleCaptureResult = useCallback(
    (asset: CapturedPhotoAsset | string | null | undefined) => {
      if (typeof asset === 'string') {
        if (asset) {
          setSelectedPhoto({ uri: asset });
        }
        return;
      }
      if (asset?.uri) {
        setSelectedPhoto(asset);
      }
    },
    [],
  );

  const capturePhoto = useCallback(
    async (cameraRef: RefObject<CameraCaptureHandle | null>) => {
      if (!cameraRef.current || !beginCapture()) {
        return;
      }
      try {
        const photo = await cameraRef.current.takePictureAsync({ quality: 0.85 });
        handleCaptureResult(photo);
      } catch {
        // no-op
      } finally {
        endCapture();
      }
    },
    [beginCapture, endCapture, handleCaptureResult],
  );

  const openGallery = useCallback(async () => {
    if (selectedPhoto) {
      return;
    }
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(galleryPermissionTitle, galleryPermissionMessage);
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.85,
    });
    if (result.canceled || !result.assets?.length) {
      return;
    }
    const asset = result.assets[0];
    if (!asset?.uri) {
      return;
    }
    setSelectedPhoto({
      uri: asset.uri,
      width: asset.width,
      height: asset.height,
    });
  }, [galleryPermissionMessage, galleryPermissionTitle, selectedPhoto]);

  const discardPreview = useCallback(() => {
    setSelectedPhoto(null);
    setCameraReady(false);
    cancelZoomAnimation();
    applyZoom(0);
  }, [applyZoom, cancelZoomAnimation]);

  const showCamera = !selectedPhoto;
  const showPreview = Boolean(selectedPhoto);

  return useMemo(
    () => ({
      cameraReady,
      onCameraReady: () => setCameraReady(true),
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
      beginCapture,
      endCapture,
      toggleFlash,
      toggleFacing,
      handleCaptureResult,
      capturePhoto,
      openGallery,
      discardPreview,
      showCamera,
      showPreview,
    }),
    [
      beginCapture,
      beginPinchZoom,
      cameraReady,
      capturing,
      discardPreview,
      endCapture,
      endPinchZoom,
      facing,
      flash,
      flashForCamera,
      handleCaptureResult,
      capturePhoto,
      openGallery,
      selectZoomChip,
      selectedPhoto,
      showCamera,
      showPreview,
      toggleFacing,
      toggleFlash,
      updatePinchZoom,
      zoom,
      zoomChips,
    ],
  );
}
