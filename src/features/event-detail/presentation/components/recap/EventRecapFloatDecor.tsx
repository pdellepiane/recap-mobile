import { useEffect } from 'react';
import type { ImageSourcePropType, ImageStyle, StyleProp } from 'react-native';
import { Image, StyleSheet } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

export type EventRecapFloatMotion = 'driftX' | 'driftY' | 'pulse' | 'driftXY';

type Props = {
  source: ImageSourcePropType;
  style?: StyleProp<ImageStyle>;
  motion: EventRecapFloatMotion;
  /** Peak travel in px (or scale delta for pulse). Keep small for a tidy float. */
  amplitude?: number;
  /** Full loop duration (out and back). */
  durationMs?: number;
  delayMs?: number;
  /** Optional static rotation applied on top of the float (e.g. `'1deg'`). */
  rotate?: string;
};

/**
 * Decorative story asset with a continuous sine float/pulse (no ping-pong hitch).
 */
export function EventRecapFloatDecor({
  source,
  style,
  motion,
  amplitude = 7,
  durationMs = 3200,
  delayMs = 0,
  rotate,
}: Props) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(
      delayMs,
      withRepeat(
        withTiming(1, {
          duration: Math.max(1600, durationMs),
          easing: Easing.linear,
        }),
        -1,
        false,
      ),
    );
  }, [delayMs, durationMs, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    // Continuous sine keeps velocity soft at the ends (unlike withTiming reverse).
    const wave = Math.sin(progress.value * Math.PI * 2);
    if (motion === 'pulse') {
      return {
        transform: [{ scale: 1 + amplitude * wave }, ...(rotate ? [{ rotate }] : [])],
      };
    }
    if (motion === 'driftX') {
      return {
        transform: [{ translateX: amplitude * wave }, ...(rotate ? [{ rotate }] : [])],
      };
    }
    if (motion === 'driftY') {
      return {
        transform: [{ translateY: amplitude * wave }, ...(rotate ? [{ rotate }] : [])],
      };
    }
    return {
      transform: [
        { translateX: amplitude * wave },
        { translateY: amplitude * 0.55 * Math.cos(progress.value * Math.PI * 2) },
        ...(rotate ? [{ rotate }] : []),
      ],
    };
  });

  return (
    <Animated.View
      style={[style, animatedStyle]}
      pointerEvents="none"
      renderToHardwareTextureAndroid
    >
      <Image source={source} style={styles.fill} resizeMode="contain" accessibilityElementsHidden />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  fill: {
    width: '100%',
    height: '100%',
  },
});
