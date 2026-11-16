import {
  TRIM_HANDLE_WIDTH,
  TRIM_PLAYHEAD_WIDTH,
  useVideoTrimTimeline,
  type TrimEdge,
  type TrimRange,
} from '../../hooks/useVideoTrimTimeline';
import { colors } from '@/src/ui';
import { Image } from 'expo-image';
import type { VideoThumbnail } from 'expo-video';
import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated from 'react-native-reanimated';

export type { TrimEdge, TrimRange } from '../../hooks/useVideoTrimTimeline';

export const TRIM_TRACK_HEIGHT = 56;
const FRAME_BORDER = 3;

type Props = {
  durationMs: number;
  range: TrimRange;
  minMs: number;
  maxMs: number;
  /** Playback position for the playhead; hidden while dragging. */
  currentMs: number;
  thumbnails: VideoThumbnail[];
  accentColor?: string;
  onLayoutWidth?: (width: number) => void;
  /** Live updates while dragging (throttled). `edge` tells which frame to show. */
  onRangeChange: (range: TrimRange, edge: TrimEdge) => void;
  /** Final range when the finger lifts. */
  onRangeCommit: (range: TrimRange) => void;
  /** Playhead drag: start, throttled position, release (all in ms). */
  onScrubStart?: () => void;
  onScrub?: (ms: number) => void;
  onScrubEnd?: (ms: number) => void;
};

/** Video trim track: thumbnails, two handles, draggable window, dimmed outside, playhead. */
export const EventVideoTrimTimeline = memo(function EventVideoTrimTimeline({
  durationMs,
  range,
  minMs,
  maxMs,
  currentMs,
  thumbnails,
  accentColor = colors.accent[500],
  onLayoutWidth,
  onRangeChange,
  onRangeCommit,
  onScrubStart,
  onScrub,
  onScrubEnd,
}: Props) {
  const {
    startGesture,
    endGesture,
    moveGesture,
    frameStyle,
    leftDimStyle,
    rightDimStyle,
    onLayout,
    playheadGesture,
    playheadStyle,
    showPlayhead,
    thumbWidth,
  } = useVideoTrimTimeline({
    durationMs,
    range,
    minMs,
    maxMs,
    currentMs,
    thumbnailCount: thumbnails.length,
    onLayoutWidth,
    onRangeChange,
    onRangeCommit,
    onScrubStart,
    onScrub,
    onScrubEnd,
  });

  return (
    <View style={styles.track} onLayout={onLayout}>
      <View style={styles.thumbRow} pointerEvents="none">
        {thumbnails.map((thumbnail, index) => (
          <Image
            key={`${index}-${thumbnail.requestedTime}`}
            source={thumbnail}
            style={{ width: thumbWidth, height: TRIM_TRACK_HEIGHT }}
            contentFit="cover"
          />
        ))}
      </View>

      <Animated.View style={[styles.dim, styles.dimLeft, leftDimStyle]} pointerEvents="none" />
      <Animated.View style={[styles.dim, styles.dimRight, rightDimStyle]} pointerEvents="none" />

      <Animated.View style={[styles.frame, { borderColor: accentColor }, frameStyle]}>
        <GestureDetector gesture={moveGesture}>
          <View style={styles.moveArea} />
        </GestureDetector>
        <GestureDetector gesture={startGesture}>
          <View style={[styles.handle, styles.handleLeft, { backgroundColor: accentColor }]}>
            <View style={styles.grip} />
          </View>
        </GestureDetector>
        <GestureDetector gesture={endGesture}>
          <View style={[styles.handle, styles.handleRight, { backgroundColor: accentColor }]}>
            <View style={styles.grip} />
          </View>
        </GestureDetector>
      </Animated.View>

      {/* Above the frame so it can be grabbed; drag to scrub. */}
      {showPlayhead ? (
        <GestureDetector gesture={playheadGesture}>
          <Animated.View style={[styles.playhead, playheadStyle]} />
        </GestureDetector>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  track: {
    height: TRIM_TRACK_HEIGHT,
    borderRadius: 10,
    backgroundColor: colors.background.elevated,
  },
  thumbRow: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    borderRadius: 10,
    overflow: 'hidden',
  },
  dim: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    backgroundColor: colors.overlay.black70,
  },
  dimLeft: {
    left: 0,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  dimRight: {
    right: 0,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  // Same height as the track, inside the frame's top/bottom borders.
  playhead: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: TRIM_PLAYHEAD_WIDTH,
    borderRadius: TRIM_PLAYHEAD_WIDTH / 2,
    backgroundColor: colors.neutral.primary,
  },
  frame: {
    position: 'absolute',
    top: -FRAME_BORDER,
    bottom: -FRAME_BORDER,
    borderTopWidth: FRAME_BORDER,
    borderBottomWidth: FRAME_BORDER,
    borderRadius: 10,
  },
  moveArea: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: TRIM_HANDLE_WIDTH,
    right: TRIM_HANDLE_WIDTH,
  },
  handle: {
    position: 'absolute',
    top: -FRAME_BORDER,
    bottom: -FRAME_BORDER,
    width: TRIM_HANDLE_WIDTH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handleLeft: {
    left: 0,
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
  },
  handleRight: {
    right: 0,
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
  },
  grip: {
    width: 3,
    height: 18,
    borderRadius: 2,
    backgroundColor: colors.background.primary,
  },
});
