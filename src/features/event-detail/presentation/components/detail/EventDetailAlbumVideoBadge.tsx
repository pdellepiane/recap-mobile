import { formatAlbumVideoDuration } from '../../../data/eventAlbum';
import { colors } from '@/src/ui';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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

/** Large centered play glyph (placeholder while a video thumbnail is not ready). */
export function EventDetailAlbumVideoPlaceholder({ label }: { label?: string }) {
  return (
    <View style={styles.placeholder} pointerEvents="none">
      <View style={styles.placeholderCircle}>
        <Svg width={22} height={22} viewBox="0 0 10 10">
          <Path
            d="M2 1.2v7.6c0 .5.5.8.9.5l6-3.8c.4-.2.4-.8 0-1L2.9.7C2.5.4 2 .7 2 1.2z"
            fill={colors.neutral.primary}
          />
        </Svg>
      </View>
      {label ? <Text style={styles.placeholderLabel}>{label}</Text> : null}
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
  placeholderLabel: {
    color: colors.neutral.primary,
    fontSize: 12,
    fontWeight: '600',
  },
});
