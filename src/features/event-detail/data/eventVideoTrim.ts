import { File, Paths } from 'expo-file-system';
import { createVideoPlayer, type VideoPlayer, type VideoThumbnail } from 'expo-video';
import { compressRecapVideo } from 'recap-story-video';

/** Compressed/cut copies written this session, deleted by {@link cleanEventVideoTrimFiles}. */
const trimmedFiles = new Set<string>();

/**
 * Makes a picked video light for the album upload: H.264 ≤ 720p at ~1.2 Mbps (a 60 s clip is
 * ~9 MB), cut to `range` when given. Resolves with the file to upload; that is `inputUri`
 * itself when there is no cut and the video is already small.
 */
export async function compressEventVideo(
  inputUri: string,
  range: { startMs: number; endMs: number } | null,
): Promise<string> {
  const start = range ? Math.max(0, Math.round(range.startMs)) : 0;
  const end = range ? Math.max(start + 1, Math.round(range.endMs)) : 0;
  const output = new File(Paths.cache, `event-video-${Date.now()}.mp4`);
  trimmedFiles.add(output.uri);
  try {
    const uri = await compressRecapVideo(inputUri, output.uri, start, end);
    if (uri !== output.uri) {
      trimmedFiles.delete(output.uri);
    }
    return uri;
  } catch (error) {
    deleteQuietly(output.uri);
    trimmedFiles.delete(output.uri);
    throw error;
  }
}

/** Deletes copies created by {@link compressEventVideo}. */
export function cleanEventVideoTrimFiles(): void {
  trimmedFiles.forEach(deleteQuietly);
  trimmedFiles.clear();
}

function deleteQuietly(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Cache files are cleared by the OS eventually.
  }
}

/** Resolves once the player can read the file (or after `timeoutMs`). */
export function waitForVideoPlayerReady(player: VideoPlayer, timeoutMs = 4000): Promise<boolean> {
  if (player.status === 'readyToPlay') {
    return Promise.resolve(true);
  }
  if (player.status === 'error') {
    return Promise.resolve(false);
  }
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      subscription.remove();
      resolve(player.status === 'readyToPlay');
    }, timeoutMs);
    const subscription = player.addListener('statusChange', ({ status }) => {
      if (status === 'readyToPlay' || status === 'error') {
        clearTimeout(timer);
        subscription.remove();
        resolve(status === 'readyToPlay');
      }
    });
  });
}

/** First frame of a local video for the preview strip; null when it can't be read. */
export async function eventVideoFirstFrame(uri: string): Promise<VideoThumbnail | null> {
  let player: VideoPlayer | null = null;
  try {
    player = createVideoPlayer({ uri });
    player.muted = true;
    await waitForVideoPlayerReady(player);
    const [frame] = await player.generateThumbnailsAsync([0], { maxWidth: 240 });
    return frame ?? null;
  } catch {
    return null;
  } finally {
    try {
      player?.release();
    } catch {
      // Already released.
    }
  }
}
