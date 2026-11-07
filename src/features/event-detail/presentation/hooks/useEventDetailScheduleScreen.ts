import { useEventDetailRouteOptional } from '../context/EventDetailRouteContext';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { isApiRequestError } from '@/src/core/http/ApiRequestError';
import { queryClient } from '@/src/core/query/queryClient';
import type { Event } from '@/src/domain/entities';
import {
  buildMonthWeeks,
  parseDateIso,
  toDateIso,
} from '@/src/features/create-event/data/createEventCalendar';
import {
  getCreateEventDraft,
  markCreateEventDetailsSaved,
  updateCreateEventDraft,
  type CreateEventPlace,
  type CreateEventSchedule,
} from '@/src/features/create-event/data/createEventDraft';
import { buildEventUpdateFromSchedule } from '@/src/features/event-detail/data/eventUpdate';
import {
  isEventDateOnly,
  parseEventCalendarStartMs,
} from '@/src/features/events/data/eventDateTime';
import { useCreateEventPlaceFields } from '@/src/features/create-event/presentation/hooks/useCreateEventPlaceFields';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showUserToast } from '@/src/ui';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

export type ScheduleField = 'start-date' | 'start-time' | 'end-date' | 'end-time';

function todayIso(): string {
  const now = new Date();
  return toDateIso(now.getFullYear(), now.getMonth(), now.getDate());
}

function scheduleFromEventDate(
  iso: string | null | undefined,
  withTime?: boolean,
): CreateEventSchedule | null {
  const ms = parseEventCalendarStartMs(iso, withTime);
  if (ms == null) {
    return null;
  }
  const start = new Date(ms);
  const end = new Date(ms + 60 * 60 * 1000);
  return {
    startDateIso: toDateIso(start.getFullYear(), start.getMonth(), start.getDate()),
    startMinutes: start.getHours() * 60 + start.getMinutes(),
    endDateIso: toDateIso(end.getFullYear(), end.getMonth(), end.getDate()),
    endMinutes: end.getHours() * 60 + end.getMinutes(),
  };
}

function placeFromEvent(event: Event | null | undefined): CreateEventPlace | null {
  if (!event) {
    return null;
  }
  const city = event.city?.trim() || null;
  const venue = event.venue?.trim() || null;
  const location = event.location?.trim() || null;
  const label = [venue, city].filter((part) => part && part.length > 0).join(', ') || location;
  if (!label) {
    return null;
  }
  return {
    label,
    placeId: null,
    latitude: null,
    longitude: null,
    city,
    countryCode: null,
    type: null,
  };
}

function initialSchedule(event?: Event | null): CreateEventSchedule {
  const draft = getCreateEventDraft();
  if (draft.schedule) {
    return draft.schedule;
  }
  const fromEvent = scheduleFromEventDate(event?.date, event?.withTime);
  if (fromEvent) {
    return fromEvent;
  }
  const date = draft.dateIso ?? todayIso();
  return {
    startDateIso: date,
    startMinutes: 13 * 60,
    endDateIso: date,
    endMinutes: 14 * 60,
  };
}

function formatChipDate(iso: string, language: string): string {
  const parsed = parseDateIso(iso);
  if (!parsed) {
    return iso;
  }
  const date = new Date(parsed.year, parsed.monthIndex, parsed.day);
  return new Intl.DateTimeFormat(language, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

function formatChipTime(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

function endAfterStart(schedule: CreateEventSchedule): CreateEventSchedule {
  const start = dateFromParts(schedule.startDateIso, schedule.startMinutes);
  const end = dateFromParts(schedule.endDateIso, schedule.endMinutes);
  if (!start || !end || end.getTime() > start.getTime()) {
    return schedule;
  }
  const next = new Date(start.getTime() + 60 * 60 * 1000);
  return {
    ...schedule,
    endDateIso: toDateIso(next.getFullYear(), next.getMonth(), next.getDate()),
    endMinutes: next.getHours() * 60 + next.getMinutes(),
  };
}

function dateFromParts(iso: string, minutes: number): Date | null {
  const parsed = parseDateIso(iso);
  if (!parsed) {
    return null;
  }
  return new Date(
    parsed.year,
    parsed.monthIndex,
    parsed.day,
    Math.floor(minutes / 60),
    minutes % 60,
  );
}

export function useEventDetailScheduleScreen(mode: 'time' | 'details') {
  const { t, i18n } = useTranslation();
  const { goBack } = useCoordinator();
  const eventRoute = useEventDetailRouteOptional();
  const [schedule, setSchedule] = useState<CreateEventSchedule>(() =>
    initialSchedule(eventRoute?.event),
  );
  const [hasTime, setHasTime] = useState(() => {
    const fromDraft = getCreateEventDraft().schedule?.hasTime;
    if (fromDraft !== undefined) {
      return fromDraft;
    }
    return !isEventDateOnly(eventRoute?.event?.date, eventRoute?.event?.withTime);
  });
  const [place, setPlace] = useState<CreateEventPlace | null>(
    () => getCreateEventDraft().place ?? placeFromEvent(eventRoute?.event),
  );
  const [field, setField] = useState<ScheduleField>(() =>
    isEventDateOnly(eventRoute?.event?.date, eventRoute?.event?.withTime)
      ? 'start-date'
      : 'start-time',
  );
  const [showPlace, setShowPlace] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const placeFields = useCreateEventPlaceFields(
    getCreateEventDraft().place ?? placeFromEvent(eventRoute?.event),
  );
  const [cursor, setCursor] = useState(() => {
    const parsed = parseDateIso(initialSchedule(eventRoute?.event).startDateIso);
    const now = new Date();
    return {
      year: parsed?.year ?? now.getFullYear(),
      monthIndex: parsed?.monthIndex ?? now.getMonth(),
    };
  });

  useFocusEffect(
    useCallback(() => {
      setPlace(getCreateEventDraft().place ?? placeFromEvent(eventRoute?.event));
    }, [eventRoute?.event]),
  );

  const activeIso = field.startsWith('end') ? schedule.endDateIso : schedule.startDateIso;
  const activeParsed = parseDateIso(activeIso);
  const selectedDay =
    activeParsed &&
    activeParsed.year === cursor.year &&
    activeParsed.monthIndex === cursor.monthIndex
      ? activeParsed.day
      : null;
  const now = new Date();
  const todayDay =
    now.getFullYear() === cursor.year && now.getMonth() === cursor.monthIndex
      ? now.getDate()
      : null;

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(i18n.language, { month: 'long', year: 'numeric' }).format(
        new Date(cursor.year, cursor.monthIndex, 1),
      ),
    [cursor.monthIndex, cursor.year, i18n.language],
  );

  const patch = (next: CreateEventSchedule) => {
    setSchedule(endAfterStart(next));
  };

  const onSelectDay = (day: number) => {
    const iso = toDateIso(cursor.year, cursor.monthIndex, day);
    if (field.startsWith('end')) {
      patch({ ...schedule, endDateIso: iso });
      return;
    }
    patch({ ...schedule, startDateIso: iso });
  };

  const onChangeMinutes = (minutes: number) => {
    setHasTime(true);
    if (field === 'end-time') {
      patch({ ...schedule, endMinutes: minutes });
      return;
    }
    patch({ ...schedule, startMinutes: minutes });
  };

  const shiftMonth = (delta: number) => {
    setCursor((current) => {
      const date = new Date(current.year, current.monthIndex + delta, 1);
      return { year: date.getFullYear(), monthIndex: date.getMonth() };
    });
  };

  const focusDate = (next: ScheduleField) => {
    const iso = next.startsWith('end') ? schedule.endDateIso : schedule.startDateIso;
    const parsed = parseDateIso(iso);
    if (parsed) {
      setCursor({ year: parsed.year, monthIndex: parsed.monthIndex });
    }
    setField(next);
  };

  const onConfirm = async () => {
    if (submitting) {
      return;
    }
    const next = { ...endAfterStart(schedule), hasTime };
    updateCreateEventDraft({
      schedule: next,
      dateIso: next.startDateIso,
    });
    if (!eventRoute?.eventId) {
      markCreateEventDetailsSaved();
      goBack();
      return;
    }

    const body = buildEventUpdateFromSchedule({ schedule: next, place, hasTime });
    if (!body) {
      showUserToast(t('eventDetail.updateFailed'));
      return;
    }

    setSubmitting(true);
    try {
      const updated = await eventRepository.updateEvent(eventRoute.eventId, body);
      if (!updated) {
        showUserToast(t('eventDetail.updateFailed'));
        return;
      }
      eventRoute.applyEvent(updated);
      void queryClient.invalidateQueries({ queryKey: ['homeFeed'] });
      void analytics.trackEvent(analytics.events.event_updated, {
        eventId: eventRoute.eventId,
        what: 'event_details_patched',
        why: 'user_edit_event',
      });
      showUserToast(t('createEvent.detailsSaved'), { variant: 'banner' });
      goBack();
    } catch (error) {
      showUserToast(isApiRequestError(error) ? error.message : t('eventDetail.updateFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const placeParts = useMemo(() => {
    const label = place?.label?.trim() ?? '';
    if (!label) {
      return null;
    }
    const [primary, ...rest] = label.split(',');
    return {
      primary: primary?.trim() ?? label,
      secondary: rest.join(',').trim(),
    };
  }, [place?.label]);

  return {
    title:
      mode === 'details'
        ? t('createEvent.scheduleTitleDetails')
        : t('createEvent.scheduleTitleTime'),
    field,
    showStartPicker: field.startsWith('start'),
    showEndPicker: field.startsWith('end'),
    showCalendar: field.endsWith('date'),
    startDateLabel: formatChipDate(schedule.startDateIso, i18n.language),
    startTimeLabel: hasTime ? formatChipTime(schedule.startMinutes) : '',
    endDateLabel: formatChipDate(schedule.endDateIso, i18n.language),
    endTimeLabel: hasTime ? formatChipTime(schedule.endMinutes) : '',
    minutes: field === 'end-time' ? schedule.endMinutes : schedule.startMinutes,
    onChangeMinutes,
    monthLabel,
    weekdays: t('createEvent.scheduleWeekdays').split(','),
    weeks: buildMonthWeeks(cursor.year, cursor.monthIndex),
    selectedDay,
    todayDay,
    onPreviousMonth: () => shiftMonth(-1),
    onNextMonth: () => shiftMonth(1),
    onSelectDay,
    onFocusStartDate: () => focusDate('start-date'),
    onFocusStartTime: () => {
      setHasTime(true);
      focusDate('start-time');
    },
    onFocusEndDate: () => focusDate('end-date'),
    onFocusEndTime: () => {
      setHasTime(true);
      focusDate('end-time');
    },
    placePrimary: placeParts?.primary ?? null,
    placeSecondary: placeParts?.secondary ?? '',
    showPlace,
    placeFields,
    onAddLocation: () => setShowPlace(true),
    onConfirmPlace: () => {
      const next = placeFields.commit();
      if (!next) {
        return;
      }
      setPlace(next);
      setShowPlace(false);
    },
    onClose: showPlace ? () => setShowPlace(false) : goBack,
    onConfirm,
    submitting,
  };
}
