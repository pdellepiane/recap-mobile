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

export function EventDetailScheduleCalendar({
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
    <View style={styles.wrap}>
      <View style={styles.monthRow}>
        <View style={styles.monthTitle}>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <Ionicons name="chevron-forward" size={16} color={colors.accent[500]} />
        </View>
        <View style={styles.monthNav}>
          <Pressable onPress={onPreviousMonth} hitSlop={8} accessibilityRole="button">
            <Ionicons name="chevron-back" size={20} color={colors.accent[500]} />
          </Pressable>
          <Pressable onPress={onNextMonth} hitSlop={8} accessibilityRole="button">
            <Ionicons name="chevron-forward" size={20} color={colors.accent[500]} />
          </Pressable>
        </View>
      </View>
      <View style={styles.weekRow}>
        {weekdays.map((label) => (
          <Text key={label} style={styles.weekday}>
            {label}
          </Text>
        ))}
      </View>
      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} style={styles.weekRow}>
          {week.map((day, dayIndex) => {
            const selected = day != null && day === selectedDay;
            const today = day != null && day === todayDay && !selected;
            return (
              <View key={`${weekIndex}-${dayIndex}`} style={styles.cell}>
                {day == null ? null : (
                  <Pressable
                    onPress={() => onSelectDay(day)}
                    accessibilityRole="button"
                    style={[styles.day, selected && styles.daySelected]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        today && styles.dayToday,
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
  wrap: {
    paddingTop: 8,
    paddingBottom: 12,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  monthTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  monthLabel: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 18,
    textTransform: 'capitalize',
  },
  monthNav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaMedium,
    fontSize: 11,
    letterSpacing: 0.4,
    paddingVertical: 8,
  },
  cell: {
    flex: 1,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: {
    backgroundColor: colors.accent[500],
  },
  dayText: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.signikaRegular,
    fontSize: 16,
  },
  dayToday: {
    color: colors.accent[500],
  },
  dayTextSelected: {
    color: colors.neutral.onLime,
    fontFamily: fontFamilies.signikaMedium,
  },
});
