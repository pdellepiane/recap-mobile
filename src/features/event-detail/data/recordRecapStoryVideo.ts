import { cacheDirectory, deleteAsync, readDirectoryAsync } from 'expo-file-system/legacy';
import {
  cancelRecapStoryRecording,
  isRecapStoryVideoAvailable,
  startRecapStoryRecording,
  stopRecapStoryRecording,
} from 'recap-story-video';

const RECORDING_MAX_WIDTH = 1080;
const RECORDING_FPS = 60;

async function removeQuietly(uri: string): Promise<void> {
  await deleteAsync(uri, { idempotent: true }).catch(() => undefined);
}

/** Drops videos from earlier shares so the cache does not keep growing. */
async function removePreviousStoryVideos(): Promise<void> {
  if (!cacheDirectory) {
    return;
  }
  const names = await readDirectoryAsync(cacheDirectory).catch(() => [] as string[]);
  await Promise.all(
    names
      .filter((name) => name.startsWith('recap-story-') && name.endsWith('.mp4'))
      .map((name) => removeQuietly(`${cacheDirectory}${name}`)),
  );
}

/**
 * Records the native view with `viewTag` while `play` runs, and resolves with the mp4 URI.
 * Motion is captured in real time at 60fps, so the video matches what was on screen.
 */
export async function recordRecapStoryVideo(
  viewTag: number,
  play: () => Promise<void>,
): Promise<string> {
  if (!cacheDirectory || !isRecapStoryVideoAvailable()) {
    throw new Error('recap_story_video_unavailable');
  }
  await removePreviousStoryVideos();
  const outputPath = `${cacheDirectory}recap-story-${Date.now()}.mp4`;
  await startRecapStoryRecording(viewTag, outputPath, RECORDING_MAX_WIDTH, RECORDING_FPS);
  try {
    await play();
  } catch (error) {
    await cancelRecapStoryRecording().catch(() => undefined);
    await removeQuietly(outputPath);
    throw error;
  }
  return stopRecapStoryRecording();
}
