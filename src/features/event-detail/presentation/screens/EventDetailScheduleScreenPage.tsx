import { EventDetailScheduleChip } from '../components/detail/EventDetailScheduleChip';
import { EventDetailScheduleHeader } from '../components/detail/EventDetailScheduleHeader';
import { EventDetailScheduleLocationRow } from '../components/detail/EventDetailScheduleLocationRow';
import { EventDetailSchedulePicker } from '../components/detail/EventDetailSchedulePicker';
import { EventDetailScheduleRow } from '../components/detail/EventDetailScheduleRow';
import { useEventDetailScheduleScreen } from '../hooks/useEventDetailScheduleScreen';
import { CreateEventPlaceFields } from '@/src/features/create-event/presentation/components/CreateEventPlaceFields';
import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  mode: 'time' | 'details';
};

export function EventDetailScheduleScreenPage({ mode }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const screen = useEventDetailScheduleScreen(mode);
  const picker = (
    <EventDetailSchedulePicker
      showCalendar={screen.showCalendar}
      monthLabel={screen.monthLabel}
      weekdays={screen.weekdays}
      weeks={screen.weeks}
      selectedDay={screen.selectedDay}
      todayDay={screen.todayDay}
      onPreviousMonth={screen.onPreviousMonth}
      onNextMonth={screen.onNextMonth}
      onSelectDay={screen.onSelectDay}
      minutes={screen.minutes}
      onChangeMinutes={screen.onChangeMinutes}
    />
  );

  return (
    <View style={[styles.root, { paddingTop: 12, paddingBottom: insets.bottom + 12 }]}>
      <EventDetailScheduleHeader
        title={screen.title}
        closeLabel={t('common.close')}
        confirmLabel={t('createEvent.confirm')}
        submitting={screen.submitting}
        showConfirm={!screen.showPlace}
        onClose={screen.onClose}
        onConfirm={() => {
          void screen.onConfirm();
        }}
      />

      {screen.showPlace ? (
        <>
          <CreateEventPlaceFields
            query={screen.placeFields.query}
            onChangeQuery={screen.placeFields.onChangeQuery}
            suggestions={screen.placeFields.suggestions}
            onSelectSuggestion={screen.placeFields.onSelectSuggestion}
            latitude={screen.placeFields.latitude}
            longitude={screen.placeFields.longitude}
            showInputBorder={screen.placeFields.showInputBorder}
            keyboardHeight={screen.placeFields.keyboardHeight}
            scrollRef={screen.placeFields.scrollRef}
            onInputFocus={screen.placeFields.onInputFocus}
            onInputBlur={screen.placeFields.onInputBlur}
            onInputLayout={screen.placeFields.onInputLayout}
            compact
          />
          <Button
            title={t('createEvent.confirm')}
            onPress={screen.onConfirmPlace}
            disabled={!screen.placeFields.canContinue}
            style={[styles.confirm, !screen.placeFields.canContinue && styles.confirmDisabled]}
            textStyle={!screen.placeFields.canContinue ? styles.confirmDisabledText : undefined}
          />
        </>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
          <EventDetailScheduleRow
            label={t('createEvent.scheduleStarts')}
            stacked={!screen.showStartPicker}
          >
            <EventDetailScheduleChip
              label={screen.startDateLabel}
              active={screen.field === 'start-date'}
              onPress={screen.onFocusStartDate}
            />
            <EventDetailScheduleChip
              label={screen.startTimeLabel}
              active={screen.field === 'start-time'}
              onPress={screen.onFocusStartTime}
            />
          </EventDetailScheduleRow>

          {screen.showStartPicker ? picker : null}

          <EventDetailScheduleRow label={t('createEvent.scheduleEnds')}>
            <EventDetailScheduleChip
              label={screen.endDateLabel}
              active={screen.field === 'end-date'}
              onPress={screen.onFocusEndDate}
            />
            <EventDetailScheduleChip
              label={screen.endTimeLabel}
              active={screen.field === 'end-time'}
              onPress={screen.onFocusEndTime}
            />
          </EventDetailScheduleRow>

          {screen.showEndPicker ? picker : null}

          <EventDetailScheduleLocationRow
            primary={screen.placePrimary}
            secondary={screen.placeSecondary}
            placeholder={t('createEvent.addLocation')}
            onPress={screen.onAddLocation}
          />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
    paddingHorizontal: 20,
  },
  content: {
    paddingBottom: 24,
  },
  confirm: {
    opacity: 1,
  },
  confirmDisabled: {
    backgroundColor: colors.background.elevated,
    opacity: 1,
  },
  confirmDisabledText: {
    color: colors.neutral.secondary,
  },
});
