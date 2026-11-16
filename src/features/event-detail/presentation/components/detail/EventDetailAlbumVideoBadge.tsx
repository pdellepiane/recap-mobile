import { formatAlbumVideoDuration } from '../../../data/eventAlbum';
import { colors } from '@/src/ui';
import { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

type Props = {
  durationSeconds?: number;
};

/** Play glyph + length on album video tiles. */
export const EventDetailAlbumVideoBadge = memo(function EventDetailAlbumVideoBadge({
  durationSeconds,
}: Props) {
  const label = formatAlbumVideoDuration(durationSeconds);
  return (
    <View style={styles.badge} pointerEvents="none">
      <Svg width={10} height={10} viewBox="0 0 10 10">
        <Path
          d="M2 1.2v7.6c0 .5.5.8.9.5l6-3.8c.4-.2.4-.8 0-1L2.9.7C2.5.4 2 .7 2 1.2z"
          fill={colors.neutral.primary}
        />
      </Svg>
      {label ? <Text style={styles.label}>{label}</Text> : null}
    </View>
  );
});

/** Pulsing play glyph while the server is still building the video poster. */
export function EventDetailAlbumVideoPlaceholder() {
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 700, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <View style={styles.placeholder} pointerEvents="none">
      <Animated.View style={[styles.placeholderCircle, { opacity: pulse }]}>
        <Svg width={22} height={22} viewBox="0 0 10 10">
          <Path
            d="M2 1.2v7.6c0 .5.5.8.9.5l6-3.8c.4-.2.4-.8 0-1L2.9.7C2.5.4 2 .7 2 1.2z"
            fill={colors.neutral.primary}
          />
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: colors.overlay.black55,
  },
  label: {
    color: colors.neutral.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  placeholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.background.elevated,
  },
  placeholderCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingLeft: 3,
    backgroundColor: colors.overlay.black55,
  },
});
