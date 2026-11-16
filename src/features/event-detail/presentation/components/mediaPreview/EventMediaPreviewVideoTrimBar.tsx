import { EVENT_VIDEO_MAX_MS, EVENT_VIDEO_MIN_MS } from '../../../data/eventMediaDraft';
import type { TrimEdge, TrimRange } from '../../hooks/useVideoTrimTimeline';
import { EventVideoTrimTimeline, TRIM_TRACK_HEIGHT } from './EventVideoTrimTimeline';
import { colors } from '@/src/ui';
import type { VideoThumbnail } from 'expo-video';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  /** Y position (below the close button). */
  top: number;
  /** Upload in progress: ignore touches. */
  locked: boolean;
  /** File and range loaded; otherwise a placeholder track is shown. */
  ready: boolean;
  range: TrimRange | null;
  durationMs: number;
  currentMs: number;
  thumbnails: VideoThumbnail[];
  /** "0:05 · 851 KB"; hidden when empty. */
  chipText: string;
  onLayoutWidth: (width: number) => void;
  onRangeChange: (range: TrimRange, edge: TrimEdge) => void;
  onRangeCommit: (range: TrimRange) => void;
  onScrubStart: () => void;
  onScrub: (ms: number) => void;
  onScrubEnd: (ms: number) => void;
};

/** Top of the video preview: trim filmstrip (1–60 s) and the length/size chip. */
export function EventMediaPreviewVideoTrimBar({
  top,
  locked,
  ready,
  range,
  durationMs,
  currentMs,
  thumbnails,
  chipText,
  onLayoutWidth,
  onRangeChange,
  onRangeCommit,
  onScrubStart,
  onScrub,
  onScrubEnd,
}: Props) {
  return (
    <View style={[styles.root, { top }]} pointerEvents={locked ? 'none' : 'box-none'}>
      {ready && range ? (
        <EventVideoTrimTimeline
          durationMs={durationMs}
          range={range}
          minMs={EVENT_VIDEO_MIN_MS}
          maxMs={EVENT_VIDEO_MAX_MS}
          currentMs={currentMs}
          thumbnails={thumbnails}
          onLayoutWidth={onLayoutWidth}
          onRangeChange={onRangeChange}
          onRangeCommit={onRangeCommit}
          onScrubStart={onScrubStart}
          onScrub={onScrub}
          onScrubEnd={onScrubEnd}
        />
      ) : (
        <View style={styles.timelinePlaceholder} />
      )}
      {chipText ? (
        <View style={styles.chip} pointerEvents="none">
          <Text style={styles.chipText}>{chipText}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
    left: 16,
    right: 16,
    gap: 12,
  },
  timelinePlaceholder: {
    height: TRIM_TRACK_HEIGHT,
    borderRadius: 10,
    backgroundColor: colors.overlay.black55,
  },
  chip: {
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.overlay.black55,
  },
  chipText: {
    color: colors.neutral.primary,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
});
