import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  label: string;
  active: boolean;
  onPress: () => void;
};

export function EventDetailScheduleChip({ label, active, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
    >
      <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    backgroundColor: colors.background.elevated,
    borderRadius: 28,
    paddingHorizontal: 18,
    height: 48,
    minWidth: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  text: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 18,
    fontWeight: '300',
  },
  textActive: {
    color: colors.accent[500],
  },
  pressed: {
    opacity: 0.86,
  },
});
