import { useMountedRef } from '@/src/core/hooks/useMountedRef';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useWindowDimensions } from 'react-native';
import { Gesture } from 'react-native-gesture-handler';
import {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

/** Short downward drag dismisses; morph tracks the finger quickly. */
const DISMISS_DISTANCE = 56;
const DISMISS_VELOCITY = 360;
const CLOSE_MS = 180;
const SNAP_BACK_MS = 200;
const CLOSE_EASING = Easing.bezier(0.16, 1, 0.3, 1);
/** Final circular crop size when dragging (WhatsApp-style). */
const MORPH_END_SIZE = 88;
/** Shrink completes over a shorter drag so it feels fast. */
const DRAG_MORPH_RANGE = 140;
/** Keep the behind-screen blur until the circle is this far through the shrink. */
const BLUR_UNTIL_MORPH = 0.9;

function recapMorphLayout(drag: number, screenW: number, screenH: number) {
  'worklet';
  const t = interpolate(drag, [0, DRAG_MORPH_RANGE], [0, 1], Extrapolation.CLAMP);
  const drop = interpolate(
    drag,
    [0, DRAG_MORPH_RANGE, screenH],
    [0, 0, screenH],
    Extrapolation.CLAMP,
  );
  if (t <= 0) {
    return { t, drop, size: 0, left: 0, top: 0, fullscreen: true as const };
  }
  const coverCircle = Math.sqrt(screenW * screenW + screenH * screenH) * 0.8;
  const size = interpolate(t, [0, 1], [coverCircle, MORPH_END_SIZE], Extrapolation.CLAMP);
  return {
    t,
    drop,
    size,
    left: (screenW - size) / 2,
    top: (screenH - size) / 2,
    fullscreen: false as const,
  };
}

/**
 * Vertical pan down to dismiss (WhatsApp stories-style). `resetKey` resets position when context changes (e.g. slide).
 */
export function useSwipeDownToClose(onClose: () => void, resetKey: number, gestureEnabled = true) {
  const { width: screenW, height: screenH } = useWindowDimensions();
  const translateY = useSharedValue(0);
  const dragOffset = useSharedValue(0);
  const blocksTapRef = useRef(false);
  const setBlocksTap = useCallback((next: boolean) => {
    blocksTapRef.current = next;
  }, []);
  const releaseBlocksTap = useCallback(() => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        blocksTapRef.current = false;
      }, 48);
    });
  }, []);
  const mountedRef = useMountedRef();
  const close = useCallback(() => {
    if (!mountedRef.current) {
      return;
    }
    onClose();
  }, [mountedRef, onClose]);

  useEffect(() => {
    cancelAnimation(translateY);
    translateY.value = 0;
    return () => {
      cancelAnimation(translateY);
    };
  }, [resetKey, translateY]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(gestureEnabled)
        .activeOffsetY(8)
        .failOffsetX([-56, 56])
        .onStart(() => {
          cancelAnimation(translateY);
          dragOffset.value = translateY.value;
          runOnJS(setBlocksTap)(true);
        })
        .onUpdate((e) => {
          translateY.value = Math.min(screenH, Math.max(0, dragOffset.value + e.translationY));
        })
        .onEnd((e) => {
          const drag = translateY.value;
          const shouldClose =
            drag >= DISMISS_DISTANCE || (drag >= 24 && e.velocityY > DISMISS_VELOCITY);
          if (shouldClose) {
            translateY.value = withTiming(
              screenH,
              { duration: CLOSE_MS, easing: CLOSE_EASING },
              (finished) => {
                if (finished) {
                  runOnJS(close)();
                }
              },
            );
            return;
          }
          if (drag <= 0.5) {
            translateY.value = 0;
            return;
          }
          translateY.value = withTiming(0, { duration: SNAP_BACK_MS, easing: CLOSE_EASING });
        })
        .onFinalize(() => {
          runOnJS(releaseBlocksTap)();
        }),
    [close, dragOffset, gestureEnabled, releaseBlocksTap, screenH, setBlocksTap, translateY],
  );

  const dimmerStyle = useAnimatedStyle(() => {
    const t = interpolate(translateY.value, [0, DRAG_MORPH_RANGE], [0, 1], Extrapolation.CLAMP);
    return {
      backgroundColor: '#000',
      opacity: interpolate(
        t,
        [0, 0.06, BLUR_UNTIL_MORPH, 1],
        [1, 0.52, 0.52, 0],
        Extrapolation.CLAMP,
      ),
    };
  });

  const frostStyle = useAnimatedStyle(() => {
    const t = interpolate(translateY.value, [0, DRAG_MORPH_RANGE], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: interpolate(t, [0, 0.05, BLUR_UNTIL_MORPH, 1], [0, 1, 1, 0], Extrapolation.CLAMP),
    };
  });

  const mediaShellStyle = useAnimatedStyle(() => {
    const layout = recapMorphLayout(translateY.value, screenW, screenH);
    if (layout.fullscreen) {
      return {
        position: 'absolute' as const,
        left: 0,
        top: 0,
        width: screenW,
        height: screenH,
        borderRadius: 0,
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        overflow: 'hidden' as const,
        backgroundColor: '#000',
        zIndex: 1,
      };
    }
    const borderRadius = layout.size / 2;
    return {
      position: 'absolute' as const,
      left: layout.left,
      top: layout.top + layout.drop,
      width: layout.size,
      height: layout.size,
      borderRadius,
      borderTopLeftRadius: borderRadius,
      borderTopRightRadius: borderRadius,
      borderBottomLeftRadius: borderRadius,
      borderBottomRightRadius: borderRadius,
      overflow: 'hidden' as const,
      backgroundColor: '#000',
      zIndex: 1,
    };
  }, [screenH, screenW]);

  /** Keeps photo + chrome in screen space so the circle clips them instead of dragging them in Y. */
  const contentPinStyle = useAnimatedStyle(() => {
    const layout = recapMorphLayout(translateY.value, screenW, screenH);
    if (layout.fullscreen) {
      return {
        position: 'absolute' as const,
        left: 0,
        top: 0,
        width: screenW,
        height: screenH,
      };
    }
    return {
      position: 'absolute' as const,
      left: -layout.left,
      top: -layout.top,
      width: screenW,
      height: screenH,
    };
  }, [screenH, screenW]);

  const chromeStyle = useAnimatedStyle(() => ({
    opacity: 1,
  }));

  return {
    panGesture,
    dimmerStyle,
    frostStyle,
    mediaShellStyle,
    contentPinStyle,
    chromeStyle,
    blocksTapRef,
  };
}
