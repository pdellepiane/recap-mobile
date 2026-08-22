/**
 * Camera-app style zoom chips for expo-camera.
 *
 * expo-camera `zoom` is normalized: 0 = widest, 1 = device max zoom.
 * Chip labels (1×, 2×, …) are UX targets mapped onto that range.
 */

import { Platform } from 'react-native';

export type CameraZoomChip = {
  id: string;
  label: string;
  /** expo-camera `zoom` prop (0–1). */
  zoom: number;
};

/** iOS presets — includes ultra-wide (0.5x) */
const IOS_ZOOM_PRESETS: CameraZoomChip[] = [
  { id: '0.5x', label: '0.5×', zoom: 0 },
  { id: '1x', label: '1×', zoom: 0.11 },
  { id: '2x', label: '2×', zoom: 0.22 },
  { id: '3x', label: '3×', zoom: 0.45 },
];

/** Android presets — no ultra-wide, starts at 1x */
const ANDROID_ZOOM_PRESETS: CameraZoomChip[] = [
  { id: '1x', label: '1×', zoom: 0 },
  { id: '2x', label: '2×', zoom: 0.22 },
  { id: '3x', label: '3×', zoom: 0.45 },
];

export function resolveZoomChips(): CameraZoomChip[] {
  return Platform.OS === 'ios' ? IOS_ZOOM_PRESETS : ANDROID_ZOOM_PRESETS;
}

export function activeZoomChipId(chips: CameraZoomChip[], zoom: number): string {
  let best = chips[0];
  let bestDist = Number.POSITIVE_INFINITY;
  for (const chip of chips) {
    const dist = Math.abs(zoom - chip.zoom);
    if (dist < bestDist) {
      best = chip;
      bestDist = dist;
    }
  }
  return best?.id ?? '';
}

export function clampExpoZoom(value: number): number {
  return Math.min(1, Math.max(0, value));
}

/** Chip tap animation duration (ms). */
export const ZOOM_CHIP_ANIMATION_MS = 280;

/** Pinch sensitivity — lower = gentler incremental zoom. */
export const PINCH_ZOOM_STEP_GAIN = 0.42;

export function easeOutCubic(t: number): number {
  const clamped = Math.min(1, Math.max(0, t));
  return 1 - (1 - clamped) ** 3;
}
