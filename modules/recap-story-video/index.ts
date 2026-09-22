import { requireOptionalNativeModule } from 'expo-modules-core';
import { Platform } from 'react-native';

type RecapStoryVideoNativeModule = {
  createSlideshow(
    imagePaths: string[],
    outputPath: string,
    width: number,
    height: number,
    frameDurationMs: number,
  ): Promise<string>;
};

const nativeModule =
  Platform.OS === 'ios' || Platform.OS === 'android'
    ? requireOptionalNativeModule<RecapStoryVideoNativeModule>('RecapStoryVideo')
    : null;

export function isRecapStoryVideoAvailable(): boolean {
  return nativeModule != null;
}

export function createRecapStorySlideshow(
  imagePaths: string[],
  outputPath: string,
  width: number,
  height: number,
  frameDurationMs: number,
): Promise<string> {
  if (!nativeModule) {
    return Promise.reject(new Error('recap_story_video_unavailable'));
  }
  return nativeModule.createSlideshow(imagePaths, outputPath, width, height, frameDurationMs);
}
