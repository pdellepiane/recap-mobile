import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  primary: string | null;
  secondary: string;
  placeholder: string;
  onPress: () => void;
};

export function EventDetailScheduleLocationRow({
  primary,
  secondary,
  placeholder,
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Ionicons name="location-outline" size={22} color={colors.brand[200]} />
      <View style={styles.copy}>
        <Text style={styles.title}>{primary ?? placeholder}</Text>
        {secondary ? <Text style={styles.subtitle}>{secondary}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={24} color={colors.neutral.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    marginTop: 40,
    marginBottom: 4,
    minHeight: 72,
    borderRadius: 16,
    backgroundColor: colors.background.elevated,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  copy: {
    flex: 1,
  },
  title: {
    color: colors.neutral.lightest,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 20,
    lineHeight: 28,
    fontWeight: '400',
  },
  subtitle: {
    color: colors.neutral.lightest,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 12,
    fontWeight: '300',
    lineHeight: 16,
    marginTop: 2,
  },
  pressed: {
    opacity: 0.86,
  },
});
