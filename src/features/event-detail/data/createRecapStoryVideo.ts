import { cacheDirectory, deleteAsync, readDirectoryAsync } from 'expo-file-system/legacy';
import { createRecapStorySlideshow, isRecapStoryVideoAvailable } from 'recap-story-video';

async function removeQuietly(uri: string): Promise<void> {
  await deleteAsync(uri, { idempotent: true }).catch(() => undefined);
}

/** Drops slideshows from earlier shares so the cache does not keep growing. */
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
 * Builds a video from screenshots of the story frames.
 * Width and height 0 let the encoder match the screenshot size.
 */
export async function createRecapStoryVideo(
  frameUris: string[],
  frameDurationMs: number,
): Promise<string> {
  const frames = frameUris.map((uri) => uri.trim()).filter(Boolean);
  if (!cacheDirectory || frames.length === 0 || !isRecapStoryVideoAvailable()) {
    throw new Error('recap_story_video_unavailable');
  }

  await removePreviousStoryVideos();
  const outputPath = `${cacheDirectory}recap-story-${Date.now()}.mp4`;
  try {
    await createRecapStorySlideshow(frames, outputPath, 0, 0, frameDurationMs);
    return outputPath;
  } catch (error) {
    await removeQuietly(outputPath);
    throw error;
  }
}
