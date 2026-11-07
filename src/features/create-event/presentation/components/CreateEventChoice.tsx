import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

type Tone = 'join' | 'create';

type Props = {
  tone: Tone;
  title: string;
  icon: ReactNode;
  onPress: () => void;
  disabled?: boolean;
  busy?: boolean;
};

export function CreateEventChoice({
  tone,
  title,
  icon,
  onPress,
  disabled = false,
  busy = false,
}: Props) {
  const isDisabled = disabled || busy;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={title.replace(/\n/g, ' ')}
      accessibilityState={{ disabled: isDisabled, busy }}
      style={({ pressed }) => [
        styles.card,
        tone === 'join' ? styles.joinCard : styles.createCard,
        pressed && styles.pressed,
      ]}
    >
      {icon}
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.trailing}>
        {busy ? (
          <ActivityIndicator color={colors.neutral.primary} />
        ) : (
          <Ionicons name="chevron-forward" size={24} color={colors.neutral.primary} />
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    paddingRight: 14,
    gap: 16,
  },
  joinCard: {
    backgroundColor: colors.createEvent.haveCard,
    marginBottom: 16,
  },
  createCard: {
    backgroundColor: colors.createEvent.newCard,
  },
  pressed: {
    opacity: 0.88,
  },
  cardTitle: {
    flex: 1,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontWeight: '400',
    fontSize: 20,
    lineHeight: 28,
  },
  trailing: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
