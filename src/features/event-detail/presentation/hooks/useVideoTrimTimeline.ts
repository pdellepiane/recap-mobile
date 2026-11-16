import { useCallback, useEffect, useRef, useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

export const TRIM_HANDLE_WIDTH = 16;
export const TRIM_PLAYHEAD_WIDTH = 4;
/** Throttle for live seek / label updates while dragging. */
const CHANGE_THROTTLE_MS = 60;

export type TrimRange = { startMs: number; endMs: number };
export type TrimEdge = 'start' | 'end' | 'move';

type Params = {
  durationMs: number;
  range: TrimRange;
  minMs: number;
  maxMs: number;
  /** Playback position for the playhead; hidden while dragging. */
  currentMs: number;
  thumbnailCount: number;
  onLayoutWidth?: (width: number) => void;
  /** Live updates while dragging (throttled). `edge` tells which frame to show. */
  onRangeChange: (range: TrimRange, edge: TrimEdge) => void;
  /** Final range when the finger lifts. */
  onRangeCommit: (range: TrimRange) => void;
  /** Playhead drag started (pause playback). */
  onScrubStart?: () => void;
  /** Playhead dragged to `ms` (throttled). */
  onScrub?: (ms: number) => void;
  /** Playhead released at `ms`. */
  onScrubEnd?: (ms: number) => void;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Trim track state: handle/window positions (shared values), pan gestures with min/max
 * length, animated frame/dim styles, and the playhead position between the handles.
 */
export function useVideoTrimTimeline({
  durationMs,
  range,
  minMs,
  maxMs,
  currentMs,
  thumbnailCount,
  onLayoutWidth,
  onRangeChange,
  onRangeCommit,
  onScrubStart,
  onScrub,
  onScrubEnd,
}: Params) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startX = useSharedValue(0);
  const endX = useSharedValue(0);
  const [scrubbing, setScrubbing] = useState(false);
  const playheadPos = useSharedValue(0);
  const originRef = useRef({ start: 0, end: 0 });
  const scrubOriginRef = useRef(0);
  const lastEmitRef = useRef(0);

  const msToPx = useCallback(
    (ms: number) => (durationMs > 0 ? (ms / durationMs) * trackWidth : 0),
    [durationMs, trackWidth],
  );
  const pxToMs = useCallback(
    (px: number) => (trackWidth > 0 ? (px / trackWidth) * durationMs : 0),
    [durationMs, trackWidth],
  );

  // Follow the parent's range when not dragging (initial value, restored trims).
  useEffect(() => {
    if (dragging || trackWidth <= 0) {
      return;
    }
    startX.value = msToPx(range.startMs);
    endX.value = msToPx(range.endMs);
  }, [dragging, endX, msToPx, range.endMs, range.startMs, startX, trackWidth]);

  const minPx = Math.max(msToPx(minMs), TRIM_HANDLE_WIDTH * 2 + 4);
  const maxPx = durationMs <= maxMs ? trackWidth : msToPx(maxMs);

  const currentRange = useCallback(
    (): TrimRange => ({
      startMs: Math.round(pxToMs(startX.value)),
      endMs: Math.round(pxToMs(endX.value)),
    }),
    [endX, pxToMs, startX],
  );

  const emitChange = useCallback(
    (edge: TrimEdge) => {
      const now = Date.now();
      if (now - lastEmitRef.current < CHANGE_THROTTLE_MS) {
        return;
      }
      lastEmitRef.current = now;
      onRangeChange(currentRange(), edge);
    },
    [currentRange, onRangeChange],
  );

  const begin = useCallback(() => {
    originRef.current = { start: startX.value, end: endX.value };
    lastEmitRef.current = 0;
    setDragging(true);
  }, [endX, startX]);

  const finish = useCallback(() => {
    setDragging(false);
    onRangeCommit(currentRange());
  }, [currentRange, onRangeCommit]);

  const startGesture = Gesture.Pan()
    .runOnJS(true)
    .hitSlop({ left: 14, right: 8, top: 10, bottom: 10 })
    .onBegin(begin)
    .onUpdate((event) => {
      const end = endX.value;
      startX.value = clamp(
        originRef.current.start + event.translationX,
        Math.max(0, end - maxPx),
        end - minPx,
      );
      emitChange('start');
    })
    .onFinalize(finish);

  const endGesture = Gesture.Pan()
    .runOnJS(true)
    .hitSlop({ left: 8, right: 14, top: 10, bottom: 10 })
    .onBegin(begin)
    .onUpdate((event) => {
      const start = startX.value;
      endX.value = clamp(
        originRef.current.end + event.translationX,
        start + minPx,
        Math.min(trackWidth, start + maxPx),
      );
      emitChange('end');
    })
    .onFinalize(finish);

  const moveGesture = Gesture.Pan()
    .runOnJS(true)
    .onBegin(begin)
    .onUpdate((event) => {
      const width = originRef.current.end - originRef.current.start;
      const start = clamp(originRef.current.start + event.translationX, 0, trackWidth - width);
      startX.value = start;
      endX.value = start + width;
      emitChange('move');
    })
    .onFinalize(finish);

  const frameStyle = useAnimatedStyle(() => ({
    left: startX.value,
    width: Math.max(0, endX.value - startX.value),
  }));
  const leftDimStyle = useAnimatedStyle(() => ({ width: Math.max(0, startX.value) }));
  const rightDimStyle = useAnimatedStyle(() => ({ left: endX.value }));

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const width = Math.round(event.nativeEvent.layout.width);
      setTrackWidth(width);
      onLayoutWidth?.(width);
    },
    [onLayoutWidth],
  );

  // Playhead travels between the handles' inner edges: right of the start handle at the
  // clip start, left of the end handle at the clip end.
  const innerStartX = msToPx(range.startMs) + TRIM_HANDLE_WIDTH;
  const innerEndX = Math.max(
    innerStartX,
    msToPx(range.endMs) - TRIM_HANDLE_WIDTH - TRIM_PLAYHEAD_WIDTH,
  );
  const rangeMs = range.endMs - range.startMs;
  const clipProgress =
    rangeMs > 0 ? Math.min(1, Math.max(0, (currentMs - range.startMs) / rangeMs)) : 0;
  const playheadX = innerStartX + clipProgress * (innerEndX - innerStartX);
  const showPlayhead =
    !dragging &&
    trackWidth > 0 &&
    (scrubbing || (currentMs >= range.startMs - 250 && currentMs <= range.endMs));
  const thumbWidth = thumbnailCount > 0 ? trackWidth / thumbnailCount : 0;

  // Follow playback unless the user is holding the playhead.
  useEffect(() => {
    if (!scrubbing) {
      playheadPos.value = playheadX;
    }
  }, [playheadPos, playheadX, scrubbing]);

  const playheadToMs = useCallback(
    (x: number) => {
      const span = innerEndX - innerStartX;
      const progress = span > 0 ? clamp((x - innerStartX) / span, 0, 1) : 0;
      return Math.round(range.startMs + progress * rangeMs);
    },
    [innerEndX, innerStartX, range.startMs, rangeMs],
  );

  // Drag the playhead to preview any frame inside the clip.
  const playheadGesture = Gesture.Pan()
    .runOnJS(true)
    .hitSlop({ left: 6, right: 10, top: 12, bottom: 12 })
    .onBegin(() => {
      scrubOriginRef.current = playheadPos.value;
      lastEmitRef.current = 0;
      setScrubbing(true);
      onScrubStart?.();
    })
    .onUpdate((event) => {
      const x = clamp(scrubOriginRef.current + event.translationX, innerStartX, innerEndX);
      playheadPos.value = x;
      const now = Date.now();
      if (now - lastEmitRef.current >= CHANGE_THROTTLE_MS) {
        lastEmitRef.current = now;
        onScrub?.(playheadToMs(x));
      }
    })
    .onFinalize(() => {
      setScrubbing(false);
      onScrubEnd?.(playheadToMs(playheadPos.value));
    });

  const playheadStyle = useAnimatedStyle(() => ({ left: playheadPos.value }));

  return {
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
  };
}
