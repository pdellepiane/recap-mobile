import { useEffect } from 'react';
import {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

const ENTER_MS = 220;
const ENTER_EASING = Easing.bezier(0.22, 1, 0.36, 1);

/**
 * Recap modal entrance: photo is visible immediately; chrome fades in after the stack fade.
 */
export function useRecapEnterAnimation(isReady: boolean) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!isReady) {
      progress.value = 0;
      return;
    }
    progress.value = withTiming(1, { duration: ENTER_MS, easing: ENTER_EASING });
  }, [isReady, progress]);

  const dimmerEnterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.4], [0.35, 1]),
  }));

  const mediaEnterStyle = useAnimatedStyle(() => ({
    opacity: 1,
  }));

  const chromeEnterStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0.15, 1], [0, 1]),
  }));

  return { dimmerEnterStyle, mediaEnterStyle, chromeEnterStyle };
}
