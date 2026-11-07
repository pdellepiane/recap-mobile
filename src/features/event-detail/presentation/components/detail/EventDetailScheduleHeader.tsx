import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  title: string;
  closeLabel: string;
  confirmLabel: string;
  submitting: boolean;
  showConfirm?: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function EventDetailScheduleHeader({
  title,
  closeLabel,
  confirmLabel,
  submitting,
  showConfirm = true,
  onClose,
  onConfirm,
}: Props) {
  return (
    <View style={styles.header}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={closeLabel}
        hitSlop={8}
        style={styles.close}
      >
        <Ionicons name="close" size={26} color={colors.neutral.primary} />
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      {showConfirm ? (
        <Pressable
          onPress={onConfirm}
          disabled={submitting}
          accessibilityRole="button"
          accessibilityLabel={confirmLabel}
          style={[styles.check, submitting && styles.pressed]}
        >
          <Ionicons name="checkmark" size={22} color={colors.neutral.onLime} />
        </Pressable>
      ) : (
        <View style={styles.confirmSpacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  close: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: colors.background.tertiary,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '400',
  },
  check: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.accent[500],
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmSpacer: {
    width: 40,
    height: 40,
  },
  pressed: {
    opacity: 0.86,
  },
});
