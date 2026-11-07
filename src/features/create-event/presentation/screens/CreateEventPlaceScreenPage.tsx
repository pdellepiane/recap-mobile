import { CreateEventActions } from '../components/CreateEventActions';
import { CreateEventPlaceFields } from '../components/CreateEventPlaceFields';
import { CreateEventScreen } from '../components/CreateEventScreen';
import { useCreateEventPlaceScreen } from '../hooks/useCreateEventPlaceScreen';
import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { StyleSheet } from 'react-native';

type Props = {
  confirmOnly?: boolean;
};

export function CreateEventPlaceScreenPage({ confirmOnly = false }: Props) {
  const { t } = useTranslation();
  const screen = useCreateEventPlaceScreen(confirmOnly);

  return (
    <CreateEventScreen
      title={t('createEvent.placeTitle')}
      footer={
        confirmOnly ? (
          <Button
            title={t('createEvent.confirm')}
            onPress={screen.onContinue}
            disabled={!screen.canContinue}
            style={[styles.confirm, !screen.canContinue && styles.confirmDisabled]}
            textStyle={!screen.canContinue ? styles.confirmDisabledText : undefined}
          />
        ) : (
          <CreateEventActions
            canContinue={screen.canContinue}
            onContinue={screen.onContinue}
            onSkip={screen.onSkip}
          />
        )
      }
    >
      <CreateEventPlaceFields
        query={screen.query}
        onChangeQuery={screen.onChangeQuery}
        suggestions={screen.suggestions}
        onSelectSuggestion={screen.onSelectSuggestion}
        latitude={screen.latitude}
        longitude={screen.longitude}
        showInputBorder={screen.showInputBorder}
        keyboardHeight={screen.keyboardHeight}
        scrollRef={screen.scrollRef}
        onInputFocus={screen.onInputFocus}
        onInputBlur={screen.onInputBlur}
        onInputLayout={screen.onInputLayout}
      />
    </CreateEventScreen>
  );
}

const styles = StyleSheet.create({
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
