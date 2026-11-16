import { formatAlbumVideoDuration } from '../../data/eventAlbum';
import {
  draftVideoInitialRange,
  EVENT_VIDEO_COMPRESSED_BYTES_PER_SECOND,
  formatDraftBytes,
  type EventMediaDraftItem,
} from '../../data/eventMediaDraft';
import type { TrimEdge, TrimRange } from './useVideoTrimTimeline';
import { useEvent, useEventListener } from 'expo';
import { useVideoPlayer, type VideoThumbnail } from 'expo-video';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Roughly one thumbnail per 48 px of track. */
const THUMB_TARGET_PX = 48;

type Params = {
  item: EventMediaDraftItem;
  /** Upload in progress: pause and ignore play toggles. */
  locked: boolean;
  onDurationKnown: (itemId: string, durationMs: number) => void;
  onRangeCommit: (itemId: string, range: TrimRange) => void;
};

/**
 * Upload-preview video state: player, real duration, selected range (looped), filmstrip
 * frames, timeline/playhead handlers, and the "0:05 · 851 KB" chip text.
 */
export function useEventMediaPreviewVideo({
  item,
  locked,
  onDurationKnown,
  onRangeCommit,
}: Params) {
  const player = useVideoPlayer({ uri: item.uri }, (p) => {
    p.loop = false;
    p.timeUpdateEventInterval = 0.1;
  });
  const { status } = useEvent(player, 'statusChange', { status: player.status });
  const { isPlaying } = useEvent(player, 'playingChange', { isPlaying: player.playing });
  const [durationMs, setDurationMs] = useState<number>(item.durationMs ?? 0);
  const [range, setRange] = useState<TrimRange | null>(() =>
    item.durationMs ? draftVideoInitialRange(item, item.durationMs) : null,
  );
  const [currentMs, setCurrentMs] = useState(range?.startMs ?? 0);
  const [poster, setPoster] = useState<VideoThumbnail | null>(item.thumbnail ?? null);
  const [thumbnails, setThumbnails] = useState<VideoThumbnail[]>(
    item.thumbnail ? [item.thumbnail] : [],
  );
  const [trackWidth, setTrackWidth] = useState(0);
  const rangeRef = useRef<TrimRange | null>(range);
  const draggingRef = useRef(false);
  const wasPlayingRef = useRef(false);

  useEffect(() => {
    rangeRef.current = range;
  }, [range]);

  // Real duration from the file (the picker may not report it, or round it).
  useEffect(() => {
    if (status !== 'readyToPlay') {
      return;
    }
    const fromPlayer = Math.round((player.duration || 0) * 1000);
    if (fromPlayer <= 0 || (durationMs && Math.abs(fromPlayer - durationMs) <= 250)) {
      return;
    }
    setDurationMs(fromPlayer);
    setRange((current) =>
      !current || current.endMs > fromPlayer ? draftVideoInitialRange(item, fromPlayer) : current,
    );
    onDurationKnown(item.id, fromPlayer);
  }, [durationMs, item, onDurationKnown, player, status]);

  // Opens paused on the first frame of the range; the user taps play.
  const hasRange = range != null;
  useEffect(() => {
    if (status !== 'readyToPlay' || !hasRange || !rangeRef.current) {
      return;
    }
    player.pause();
    player.currentTime = rangeRef.current.startMs / 1000;
  }, [hasRange, player, status]);

  useEffect(() => {
    if (locked) {
      player.pause();
    }
  }, [locked, player]);

  useEffect(() => {
    if (!item.thumbnail) {
      return;
    }
    setPoster(item.thumbnail);
    setThumbnails((current) => (current.length > 1 ? current : [item.thumbnail!]));
  }, [item.thumbnail]);

  // First frame as soon as the file can be read, so the stage and the track are not gray.
  useEffect(() => {
    let cancelled = false;
    void player
      .generateThumbnailsAsync([0], { maxWidth: 720 })
      .then((frames) => {
        const frame = frames[0];
        if (cancelled || !frame) {
          return;
        }
        setPoster(frame);
        setThumbnails((current) => (current.length > 1 ? current : [frame]));
      })
      .catch(() => {
        // The filmstrip can stay on the first frame.
      });
    return () => {
      cancelled = true;
    };
  }, [player]);

  // Filmstrip frames once size and duration are known.
  useEffect(() => {
    if (trackWidth <= 0 || durationMs <= 0) {
      return undefined;
    }
    let cancelled = false;
    const count = Math.max(4, Math.min(14, Math.round(trackWidth / THUMB_TARGET_PX)));
    const step = durationMs / 1000 / count;
    const times = Array.from({ length: count }, (_, i) => Math.max(0, step * i + step / 2));
    void player
      .generateThumbnailsAsync(times, { maxWidth: 120 })
      .then((frames) => {
        if (!cancelled && frames.length > 0) {
          setThumbnails(frames);
        }
      })
      .catch(() => {
        // The first frame already covers the track.
      });
    return () => {
      cancelled = true;
    };
  }, [durationMs, player, trackWidth]);

  // Loop inside the selected range.
  useEventListener(player, 'timeUpdate', ({ currentTime }) => {
    const current = rangeRef.current;
    if (!current || draggingRef.current) {
      return;
    }
    const ms = currentTime * 1000;
    setCurrentMs(ms);
    if (ms >= current.endMs - 40 || ms < current.startMs - 250) {
      player.currentTime = current.startMs / 1000;
    }
  });

  // Handles / window drag: pause and show the edge frame; on release go to the range start
  // and resume only if it was playing.
  const onRangeChange = useCallback(
    (next: TrimRange, edge: TrimEdge) => {
      if (!draggingRef.current) {
        wasPlayingRef.current = player.playing;
      }
      draggingRef.current = true;
      player.pause();
      setRange(next);
      const seekMs = edge === 'end' ? next.endMs : next.startMs;
      player.currentTime = seekMs / 1000;
      setCurrentMs(seekMs);
    },
    [player],
  );

  const onTimelineCommit = useCallback(
    (next: TrimRange) => {
      draggingRef.current = false;
      setRange(next);
      onRangeCommit(item.id, next);
      player.currentTime = next.startMs / 1000;
      setCurrentMs(next.startMs);
      if (wasPlayingRef.current && !locked) {
        player.play();
      }
    },
    [item.id, locked, onRangeCommit, player],
  );

  // Playhead scrubbing: pause, follow the finger, resume only if it was playing.
  const onScrubStart = useCallback(() => {
    wasPlayingRef.current = player.playing;
    draggingRef.current = true;
    player.pause();
  }, [player]);

  const onScrub = useCallback(
    (ms: number) => {
      player.currentTime = ms / 1000;
      setCurrentMs(ms);
    },
    [player],
  );

  const onScrubEnd = useCallback(
    (ms: number) => {
      player.currentTime = ms / 1000;
      setCurrentMs(ms);
      draggingRef.current = false;
      if (wasPlayingRef.current && !locked) {
        player.play();
      }
    },
    [locked, player],
  );

  const togglePlay = useCallback(() => {
    if (locked) {
      return;
    }
    if (player.playing) {
      player.pause();
    } else {
      player.play();
    }
  }, [locked, player]);

  const ready = status === 'readyToPlay' && range != null && durationMs > 0;
  const selectedMs = range ? range.endMs - range.startMs : 0;
  // Upload size after compression (≤ 720p, ~1.2 Mbps), never more than the source share.
  const sourceShareBytes =
    item.fileSize && durationMs > 0 ? (item.fileSize * selectedMs) / durationMs : 0;
  const compressedBytes = (selectedMs / 1000) * EVENT_VIDEO_COMPRESSED_BYTES_PER_SECOND;
  const estimatedBytes = sourceShareBytes
    ? Math.min(sourceShareBytes, compressedBytes)
    : compressedBytes;
  const chipText = ready
    ? [
        formatAlbumVideoDuration(selectedMs / 1000) || '0:00',
        estimatedBytes ? formatDraftBytes(estimatedBytes) : '',
      ]
        .filter(Boolean)
        .join(' · ')
    : '';

  return {
    player,
    poster,
    isPlaying,
    ready,
    range,
    durationMs,
    currentMs,
    thumbnails,
    chipText,
    setTrackWidth,
    onRangeChange,
    onTimelineCommit,
    onScrubStart,
    onScrub,
    onScrubEnd,
    togglePlay,
  };
}
