import { EventDetailScheduleCalendar } from './EventDetailScheduleCalendar';
import { EventDetailScheduleTimeWheel } from './EventDetailScheduleTimeWheel';

type Props = {
  showCalendar: boolean;
  monthLabel: string;
  weekdays: string[];
  weeks: (number | null)[][];
  selectedDay: number | null;
  todayDay: number | null;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onSelectDay: (day: number) => void;
  minutes: number;
  onChangeMinutes: (minutes: number) => void;
};

export function EventDetailSchedulePicker({
  showCalendar,
  monthLabel,
  weekdays,
  weeks,
  selectedDay,
  todayDay,
  onPreviousMonth,
  onNextMonth,
  onSelectDay,
  minutes,
  onChangeMinutes,
}: Props) {
  if (showCalendar) {
    return (
      <EventDetailScheduleCalendar
        monthLabel={monthLabel}
        weekdays={weekdays}
        weeks={weeks}
        selectedDay={selectedDay}
        todayDay={todayDay}
        onPreviousMonth={onPreviousMonth}
        onNextMonth={onNextMonth}
        onSelectDay={onSelectDay}
      />
    );
  }

  return <EventDetailScheduleTimeWheel minutesFromMidnight={minutes} onChange={onChangeMinutes} />;
}
