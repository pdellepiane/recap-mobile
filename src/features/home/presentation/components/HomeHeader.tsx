import { colors, ScreenTitle } from '@/src/ui';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

type Props = {
  greeting: string;
  joinEventAccessibilityLabel: string;
  onOpenJoinEvent: () => void;
};

export function HomeHeader({ greeting, joinEventAccessibilityLabel, onOpenJoinEvent }: Props) {
  return (
    <View style={styles.header}>
      <View style={styles.titleRow}>
        <ScreenTitle style={styles.title}>{greeting}</ScreenTitle>
        <Pressable
          onPress={onOpenJoinEvent}
          hitSlop={8}
          style={({ pressed }) => [styles.joinBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={joinEventAccessibilityLabel}
        >
          <Ionicons name="person-add-outline" size={24} color={colors.accent[500]} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    flex: 1,
    marginBottom: 24,
  },
  joinBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background.elevated,
    marginTop: 4,
  },
  pressed: {
    opacity: 0.86,
  },
});
