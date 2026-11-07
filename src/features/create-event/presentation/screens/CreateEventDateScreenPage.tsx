import { CreateEventActions } from '../components/CreateEventActions';
import { CreateEventCalendar } from '../components/CreateEventCalendar';
import { CreateEventScreen } from '../components/CreateEventScreen';
import { useCreateEventDateScreen } from '../hooks/useCreateEventDateScreen';
import { useTranslation } from '@/src/i18n';
import { InputField, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Keyboard, StyleSheet, Text } from 'react-native';

export function CreateEventDateScreenPage() {
  const { t } = useTranslation();
  const screen = useCreateEventDateScreen();

  return (
    <CreateEventScreen
      scroll
      title={t('createEvent.dateTitle')}
      footer={
        <CreateEventActions canContinue={screen.canContinue} onContinue={screen.onContinue} />
      }
    >
      <InputField
        value={screen.name}
        onChangeText={screen.onChangeName}
        placeholder={t('createEvent.namePlaceholder')}
        cursorColor={colors.accent[500]}
        selectionColor={colors.accent[500]}
        autoCapitalize="words"
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={Keyboard.dismiss}
        onFocus={screen.onNameFocus}
        onBlur={screen.onNameBlur}
        style={[
          styles.name,
          (screen.nameFocused || screen.name.trim().length > 0) && styles.nameFocused,
        ]}
      />
      <Text style={styles.dateLabel}>{t('createEvent.dateLabel')}</Text>
      <CreateEventCalendar
        monthLabel={screen.monthLabel}
        weekdays={screen.weekdays}
        weeks={screen.weeks}
        selectedDay={screen.selectedDay}
        todayDay={screen.todayDay}
        onPreviousMonth={screen.onPreviousMonth}
        onNextMonth={screen.onNextMonth}
        onSelectDay={screen.onSelectDay}
      />
    </CreateEventScreen>
  );
}

const styles = StyleSheet.create({
  name: {
    marginTop: 30,
    marginBottom: 32,
  },
  nameFocused: {
    color: colors.neutral.primary,
  },
  dateLabel: {
    color: colors.neutral.tertiary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '300',
    marginBottom: 16,
  },
});
