import { JoinEventCodeCharInputs } from '../components/JoinEventCodeCharInputs';
import { useJoinEventCodeScreen } from '../hooks/useJoinEventCodeScreen';
import { useTranslation } from '@/src/i18n';
import { Button, Form, ScreenLoading, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  initialCode?: string;
};

export function JoinEventCodeScreenPage({ initialCode }: Props) {
  const { t } = useTranslation();
  const {
    chars,
    inputRefs,
    hasError,
    isComplete,
    focusedIndex,
    errorMessage,
    isSubmitting,
    isAutoJoining,
    updateChar,
    handleKeyPress,
    focusInput,
    onSubmit,
  } = useJoinEventCodeScreen({ t, initialCode });

  if (isAutoJoining && !hasError) {
    return <ScreenLoading />;
  }

  return (
    <Form includesGoBack title={t('home.joinEventCodeScreenTitle')} topPaddingExtra={8}>
      <View style={styles.heroIconWrap}>
        <Ionicons name="keypad-outline" size={32} color={colors.accent[500]} />
      </View>
      <Text style={styles.subtitle}>{t('home.joinEventCodeScreenBody')}</Text>

      <JoinEventCodeCharInputs
        chars={chars}
        inputRefs={inputRefs}
        hasError={hasError}
        isComplete={isComplete}
        focusedIndex={focusedIndex}
        onUpdateChar={updateChar}
        onHandleKeyPress={handleKeyPress}
        onFocusInput={focusInput}
      />

      {hasError ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

      <Button
        title={t('home.joinEventCodeSubmit')}
        onPress={onSubmit}
        disabled={!isComplete || isSubmitting}
        loading={isSubmitting}
        accessibilityLabel={t('home.joinEventCodeSubmit')}
        style={styles.submitBtn}
      />
    </Form>
  );
}

const styles = StyleSheet.create({
  heroIconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.background.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  subtitle: {
    color: colors.neutral.secondary,
    fontSize: 15,
    lineHeight: 22,
    fontFamily: fontFamilies.signikaLight,
    fontWeight: '300',
    textAlign: 'center',
    marginBottom: 28,
  },
  errorText: {
    color: colors.states.error,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
    textAlign: 'center',
  },
  submitBtn: {
    marginTop: 8,
  },
});
