import { LiquidGlassView, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export type AlbumMode = 'photos' | 'people';

type Props = {
  value: AlbumMode;
  photosLabel: string;
  peopleLabel: string;
  peopleBadge: string;
  onChange: (mode: AlbumMode) => void;
};

export function EventDetailAlbumModeSegment({
  value,
  photosLabel,
  peopleLabel,
  peopleBadge,
  onChange,
}: Props) {
  return (
    <View style={styles.row}>
      <SegmentPill
        label={photosLabel}
        icon="image-outline"
        selected={value === 'photos'}
        onPress={() => onChange('photos')}
      />
      <View>
        <SegmentPill
          label={peopleLabel}
          icon="people-outline"
          selected={value === 'people'}
          onPress={() => onChange('people')}
        />
        {value !== 'people' ? (
          <View style={styles.badge} pointerEvents="none">
            <Text style={styles.badgeText}>{peopleBadge}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function SegmentPill({
  label,
  icon,
  selected,
  onPress,
}: {
  label: string;
  icon: 'image-outline' | 'people-outline';
  selected: boolean;
  onPress: () => void;
}) {
  const content = (
    <View style={styles.pillContent}>
      <Ionicons
        name={icon}
        size={18}
        color={selected ? colors.neutral.onLime : colors.neutral.primary}
      />
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </View>
  );

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
    >
      {selected ? (
        <View style={styles.selected}>{content}</View>
      ) : (
        <LiquidGlassView isInteractive style={styles.glass}>
          {content}
        </LiquidGlassView>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 18,
  },
  pillContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 18,
  },
  selected: {
    borderRadius: 22,
    backgroundColor: colors.accent[500],
    overflow: 'hidden',
  },
  glass: {
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.overlay.glassStroke,
  },
  label: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 16,
    lineHeight: 20,
  },
  labelSelected: {
    color: colors.neutral.onLime,
  },
  badge: {
    position: 'absolute',
    top: -8,
    right: -6,
    backgroundColor: colors.brand[500],
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  badgeText: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 11,
    lineHeight: 14,
  },
});
