import {
  buildMonthWeeks,
  parseDateIso,
  toDateIso,
} from '@/src/features/create-event/data/createEventCalendar';
import {
  getCreateEventDraft,
  updateCreateEventDraft,
} from '@/src/features/create-event/data/createEventDraft';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useMemo, useState } from 'react';

export function useCreateEventDateScreen() {
  const { t, i18n } = useTranslation();
  const { goToCreateEventPlace } = useCoordinator();
  const [name, setName] = useState(() => getCreateEventDraft().name);
  const [nameFocused, setNameFocused] = useState(false);
  const [dateIso, setDateIso] = useState<string | null>(() => getCreateEventDraft().dateIso);
  const [cursor, setCursor] = useState(() => {
    const parsed = parseDateIso(getCreateEventDraft().dateIso);
    const now = new Date();
    return {
      year: parsed?.year ?? now.getFullYear(),
      monthIndex: parsed?.monthIndex ?? now.getMonth(),
    };
  });

  const parsed = parseDateIso(dateIso);
  const selectedDay =
    parsed && parsed.year === cursor.year && parsed.monthIndex === cursor.monthIndex
      ? parsed.day
      : null;
  const now = new Date();
  const todayDay =
    cursor.year === now.getFullYear() && cursor.monthIndex === now.getMonth() ? now.getDate() : null;

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language, { month: 'long', year: 'numeric' }).format(
        new Date(cursor.year, cursor.monthIndex, 1),
      ),
    [cursor.monthIndex, cursor.year, i18n.language],
  );

  const onChangeName = (value: string) => {
    setName(value);
    updateCreateEventDraft({ name: value });
  };

  const onSelectDay = (day: number) => {
    const next = toDateIso(cursor.year, cursor.monthIndex, day);
    setDateIso(next);
    updateCreateEventDraft({ dateIso: next });
  };

  const shiftMonth = (delta: number) => {
    setCursor((current) => {
      const date = new Date(current.year, current.monthIndex + delta, 1);
      return { year: date.getFullYear(), monthIndex: date.getMonth() };
    });
  };

  const canContinue = name.trim().length > 0;

  const onContinue = () => {
    if (!canContinue) {
      return;
    }
    updateCreateEventDraft({ name: name.trim(), dateIso });
    goToCreateEventPlace();
  };

  return {
    name,
    onChangeName,
    nameFocused,
    onNameFocus: () => setNameFocused(true),
    onNameBlur: () => setNameFocused(false),
    monthLabel,
    weekdays: t('createEvent.weekdays').split(','),
    weeks: buildMonthWeeks(cursor.year, cursor.monthIndex),
    selectedDay,
    todayDay,
    onPreviousMonth: () => shiftMonth(-1),
    onNextMonth: () => shiftMonth(1),
    onSelectDay,
    canContinue,
    onContinue,
  };
}
