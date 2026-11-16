import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

type RecapStoryVideoNativeModule = {
  startRecording(viewTag: number, outputPath: string, maxWidth: number, fps: number): Promise<void>;
  stopRecording(): Promise<string>;
  cancelRecording(): Promise<void>;
  compressVideo(
    inputPath: string,
    outputPath: string,
    startMs: number,
    endMs: number,
  ): Promise<string>;
};

const nativeModule =
  Platform.OS === 'ios' || Platform.OS === 'android'
    ? requireOptionalNativeModule<RecapStoryVideoNativeModule>('RecapStoryVideo')
    : null;

export function isRecapStoryVideoAvailable(): boolean {
  return nativeModule != null;
}

/** Starts drawing the native view with `viewTag` into an mp4 at `fps`, `maxWidth` pixels wide at most. */
export function startRecapStoryRecording(
  viewTag: number,
  outputPath: string,
  maxWidth: number,
  fps: number,
): Promise<void> {
  if (!nativeModule) {
    return Promise.reject(new Error('recap_story_video_unavailable'));
  }
  return nativeModule.startRecording(viewTag, outputPath, maxWidth, fps);
}

/** Finishes the recording and resolves with the mp4 file URI. */
export function stopRecapStoryRecording(): Promise<string> {
  if (!nativeModule) {
    return Promise.reject(new Error('recap_story_video_unavailable'));
  }
  return nativeModule.stopRecording();
}

export function cancelRecapStoryRecording(): Promise<void> {
  if (!nativeModule) {
    return Promise.resolve();
  }
  return nativeModule.cancelRecording();
}

/**
 * Re-encodes a local video into a small mp4 at `outputPath` (H.264, short side ≤ 720 px, ~1.2 Mbps,
 * AAC) and resolves with its file URI. With `endMs > 0` it also cuts `[startMs, endMs]`
 * (frame-accurate). When there is no cut and the source is already ≤ 720p at a low bitrate,
 * nothing is written and it resolves with `inputPath`'s URI.
 * iOS: AVAssetReader/AVAssetWriter; Android: Media3 Transformer.
 */
export function compressRecapVideo(
  inputPath: string,
  outputPath: string,
  startMs: number,
  endMs: number,
): Promise<string> {
  if (!nativeModule) {
    return Promise.reject(new Error('recap_story_video_unavailable'));
  }
  return nativeModule.compressVideo(inputPath, outputPath, startMs, endMs);
}
