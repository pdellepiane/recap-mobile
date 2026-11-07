import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  monthLabel: string;
  weekdays: string[];
  weeks: (number | null)[][];
  selectedDay: number | null;
  todayDay: number | null;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (day: number) => void;
};

export function CreateEventCalendar({
  monthLabel,
  weekdays,
  weeks,
  selectedDay,
  todayDay,
  onPreviousMonth,
  onNextMonth,
  onSelectDay,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={styles.monthRow}>
        <Pressable
          onPress={onPreviousMonth}
          hitSlop={8}
          accessibilityRole="button"
          style={({ pressed }) => [styles.monthButton, pressed && styles.monthButtonPressed]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.neutral.primary} />
        </Pressable>
        <Text style={styles.monthLabel}>{monthLabel}</Text>
        <Pressable
          onPress={onNextMonth}
          hitSlop={8}
          accessibilityRole="button"
          style={({ pressed }) => [styles.monthButton, pressed && styles.monthButtonPressed]}
        >
          <Ionicons name="chevron-forward" size={22} color={colors.neutral.primary} />
        </Pressable>
      </View>
      <View style={styles.weekRow}>
        {weekdays.map((label) => (
          <Text key={label} style={styles.weekday}>
            {label}
          </Text>
        ))}
      </View>
      {weeks.map((week, index) => (
        <View key={index} style={styles.weekRow}>
          {week.map((day, dayIndex) => {
            const selected = day != null && day === selectedDay && day !== todayDay;
            const today = day != null && day === todayDay;
            return (
              <View key={`${index}-${dayIndex}`} style={styles.cell}>
                {day == null ? null : (
                  <Pressable
                    onPress={() => onSelectDay(day)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: day === selectedDay }}
                    style={[styles.day, today && styles.dayToday, selected && styles.daySelected]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        today && styles.dayTextToday,
                        selected && styles.dayTextSelected,
                      ]}
                    >
                      {day}
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.background.secondary,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    gap: 8,
  },
  monthButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  monthButtonPressed: {
    opacity: 0.72,
  },
  monthLabel: {
    flex: 1,
    textAlign: 'center',
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaBold,
    fontSize: 20,
    textTransform: 'capitalize',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 13,
    paddingVertical: 6,
  },
  cell: {
    flex: 1,
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.transparent.white,
  },
  dayToday: {
    borderColor: colors.brand[200],
  },
  daySelected: {
    backgroundColor: colors.brand[400],
    borderColor: colors.brand[400],
  },
  dayText: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
  },
  dayTextToday: {
    color: colors.brand[200],
    fontFamily: fontFamilies.signikaMedium,
  },
  dayTextSelected: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
  },
});
