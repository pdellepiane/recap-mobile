import { useEffect, useMemo } from 'react';
import type { ImageSourcePropType } from 'react-native';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';

const PIECE_COUNT = 18;

type Piece = {
  id: number;
  left: number;
  size: number;
  delay: number;
  duration: number;
  fall: number;
  drift: number;
  rotateFrom: number;
  rotateTo: number;
};

type Props = {
  source: ImageSourcePropType;
};

function makePieces(width: number, height: number): Piece[] {
  return Array.from({ length: PIECE_COUNT }, (_, id) => {
    const size = 16 + ((id * 17) % 22);
    return {
      id,
      left: ((id * 37 + 11) % 88) * 0.01 * width + 8,
      size,
      delay: (id * 95) % 1600,
      duration: 2400 + ((id * 130) % 900),
      fall: height * (0.55 + ((id * 13) % 40) / 100),
      drift: (id % 2 === 0 ? 1 : -1) * (18 + ((id * 7) % 42)),
      rotateFrom: -40 + ((id * 23) % 80),
      rotateTo: 120 + ((id * 41) % 220),
    };
  });
}

function ConfettiPiece({ piece, source }: { piece: Piece; source: ImageSourcePropType }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = 0;
    progress.value = withDelay(
      piece.delay,
      withTiming(1, { duration: piece.duration, easing: Easing.out(Easing.quad) }),
    );
  }, [piece.delay, piece.duration, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const t = progress.value;
    const sway = Math.sin(t * Math.PI * 3) * 10 * (1 - t);
    return {
      opacity: interpolate(t, [0, 0.08, 0.72, 1], [0, 1, 0.9, 0]),
      transform: [
        { translateY: interpolate(t, [0, 1], [-24, piece.fall]) },
        { translateX: interpolate(t, [0, 1], [0, piece.drift]) + sway },
        { rotate: `${interpolate(t, [0, 1], [piece.rotateFrom, piece.rotateTo])}deg` },
        { scale: interpolate(t, [0, 0.12, 1], [0.35, 1, 0.72]) },
      ],
    };
  });

  return (
    <Animated.Image
      source={source}
      style={[styles.piece, { left: piece.left, width: piece.size, height: piece.size }, animatedStyle]}
      resizeMode="contain"
      accessibilityElementsHidden
    />
  );
}

/** Burst of a recap story image falling across the current slide. */
export function EventRecapConfetti({ source }: Props) {
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(() => makePieces(width, height), [height, width]);

  return (
    <View style={styles.root} pointerEvents="none">
      {pieces.map((piece) => (
        <ConfettiPiece key={piece.id} piece={piece} source={source} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 3,
    overflow: 'hidden',
  },
  piece: {
    position: 'absolute',
    top: 72,
  },
});
