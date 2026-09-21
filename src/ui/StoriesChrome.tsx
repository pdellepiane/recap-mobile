import type { ReactNode } from 'react';
import { useRef } from 'react';
import { Pressable, StyleSheet, type GestureResponderEvent } from 'react-native';
import Animated from 'react-native-reanimated';

/** Ignore taps that moved — swipe-down must not advance the story. */
const TAP_MOVE_SLOP = 10;

export type StoriesChromeProps = {
  chromeStyle: object;
  tapStripTop: number;
  tapStripBottom: number;
  onGoPrev: () => void;
  onGoNext: () => void;
  onPauseProgress: () => void;
  onResumeProgress: () => void;
  prevAccessibilityLabel: string;
  nextAccessibilityLabel: string;
  holdToPauseAccessibilityLabel: string;
  header: ReactNode;
  footer: ReactNode;
};

function StoryTapZone({
  onPress,
  onPressIn,
  onPressOut,
  accessibilityLabel,
}: {
  onPress?: () => void;
  onPressIn: () => void;
  onPressOut: () => void;
  accessibilityLabel: string;
}) {
  const originX = useRef(0);
  const originY = useRef(0);
  const moved = useRef(false);

  const markOrigin = (event: GestureResponderEvent) => {
    originX.current = event.nativeEvent.pageX;
    originY.current = event.nativeEvent.pageY;
    moved.current = false;
  };

  const markIfMoved = (event: GestureResponderEvent) => {
    if (
      Math.abs(event.nativeEvent.pageX - originX.current) > TAP_MOVE_SLOP ||
      Math.abs(event.nativeEvent.pageY - originY.current) > TAP_MOVE_SLOP
    ) {
      moved.current = true;
    }
  };

  return (
    <Pressable
      style={styles.tapThird}
      onPressIn={(event) => {
        markOrigin(event);
        onPressIn();
      }}
      onTouchMove={markIfMoved}
      onPress={(event) => {
        markIfMoved(event);
        if (moved.current || !onPress) {
          return;
        }
        onPress();
      }}
      onPressOut={onPressOut}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    />
  );
}

/**
 * Full-screen stories overlay: left/right tap zones plus header and footer slots.
 * Feature screens supply branded chrome; swipe-down opacity is applied via `chromeStyle`.
 */
export function StoriesChrome({
  chromeStyle,
  tapStripTop,
  tapStripBottom,
  onGoPrev,
  onGoNext,
  onPauseProgress,
  onResumeProgress,
  prevAccessibilityLabel,
  nextAccessibilityLabel,
  holdToPauseAccessibilityLabel,
  header,
  footer,
}: StoriesChromeProps) {
  return (
    <>
      <Animated.View
        style={[styles.tapStrip, chromeStyle, { top: tapStripTop, bottom: tapStripBottom }]}
        pointerEvents="box-none"
      >
        <StoryTapZone
          onPress={onGoPrev}
          onPressIn={onPauseProgress}
          onPressOut={onResumeProgress}
          accessibilityLabel={prevAccessibilityLabel}
        />
        <StoryTapZone
          onPressIn={onPauseProgress}
          onPressOut={onResumeProgress}
          accessibilityLabel={holdToPauseAccessibilityLabel}
        />
        <StoryTapZone
          onPress={onGoNext}
          onPressIn={onPauseProgress}
          onPressOut={onResumeProgress}
          accessibilityLabel={nextAccessibilityLabel}
        />
      </Animated.View>
      {header}
      {footer}
    </>
  );
}

const styles = StyleSheet.create({
  tapStrip: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    zIndex: 3,
  },
  tapThird: {
    flex: 1,
  },
});
