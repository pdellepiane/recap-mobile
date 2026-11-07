import { EventDetailScheduleTimeWheelColumn } from './EventDetailScheduleTimeWheelColumn';
import {
  TIME_WHEEL_CENTER_OFFSET,
  TIME_WHEEL_HOURS,
  TIME_WHEEL_ITEM_HEIGHT,
  TIME_WHEEL_MINUTES,
  TIME_WHEEL_VISIBLE_ROWS,
} from './eventDetailTimeWheelLayout';
import { colors } from '@/src/ui';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

type Props = {
  minutesFromMidnight: number;
  onChange: (minutesFromMidnight: number) => void;
};

const FADE_TOP = [colors.background.primary, 'rgba(34, 34, 34, 0)'] as const;
const FADE_BOTTOM = ['rgba(34, 34, 34, 0)', colors.background.primary] as const;

export function EventDetailScheduleTimeWheel({ minutesFromMidnight, onChange }: Props) {
  const hour = Math.floor(minutesFromMidnight / 60);
  const minute = Math.min(55, Math.round((minutesFromMidnight % 60) / 5) * 5);

  return (
    <View style={styles.root}>
      <View style={styles.hairline} />
      <View style={styles.wheel}>
        <View style={styles.highlight} pointerEvents="none" />
        <EventDetailScheduleTimeWheelColumn
          values={TIME_WHEEL_HOURS}
          selected={hour}
          onChange={(nextHour) => onChange(nextHour * 60 + minute)}
        />
        <EventDetailScheduleTimeWheelColumn
          values={TIME_WHEEL_MINUTES}
          selected={minute}
          onChange={(nextMinute) => onChange(hour * 60 + nextMinute)}
          style={styles.minutes}
        />
        <LinearGradient colors={FADE_TOP} pointerEvents="none" style={styles.fadeTop} />
        <LinearGradient colors={FADE_BOTTOM} pointerEvents="none" style={styles.fadeBottom} />
      </View>
      <View style={styles.hairline} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    marginVertical: 8,
  },
  hairline: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#454549',
  },
  wheel: {
    height: TIME_WHEEL_ITEM_HEIGHT * TIME_WHEEL_VISIBLE_ROWS,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  minutes: {
    marginLeft: -10,
  },
  highlight: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: TIME_WHEEL_CENTER_OFFSET,
    height: TIME_WHEEL_ITEM_HEIGHT,
    borderRadius: 8,
    backgroundColor: colors.background.elevated,
  },
  fadeTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: TIME_WHEEL_ITEM_HEIGHT * 1.5,
  },
  fadeBottom: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: TIME_WHEEL_ITEM_HEIGHT * 1.5,
  },
});
