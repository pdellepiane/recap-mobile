import {
  type CameraZoomChip,
  activeZoomChipId,
} from './cameraZoomChips';
import { colors } from '@/src/ui';
import { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  chips: CameraZoomChip[];
  zoom: number;
  onSelectChip: (chip: CameraZoomChip) => void;
};

export const EventDetailCameraZoomControls = memo(function EventDetailCameraZoomControls({
  chips,
  zoom,
  onSelectChip,
}: Props) {
  const activeId = useMemo(() => activeZoomChipId(chips, zoom), [chips, zoom]);

  if (chips.length < 2) {
    return null;
  }

  return (
    <View style={styles.row} pointerEvents="box-none">
      {chips.map((chip) => {
        const selected = chip.id === activeId;
        return (
          <Pressable
            key={chip.id}
            onPress={() => onSelectChip(chip)}
            hitSlop={8}
            style={({ pressed }) => [
              styles.chip,
              selected && styles.chipSelected,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            accessibilityLabel={chip.label}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
              {selected ? chip.label : chip.label.replace('×', '')}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});

export type { CameraZoomChip };

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 108,
    zIndex: 3,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  chip: {
    minWidth: 36,
    height: 36,
    borderRadius: 18,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  chipSelected: {
    minWidth: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.states.active,
  },
  chipText: {
    color: colors.neutral.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  chipTextSelected: {
    color: '#111111',
    fontSize: 15,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.85,
  },
});
