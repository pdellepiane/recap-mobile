import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  canContinue: boolean;
  onContinue: () => void;
  onSkip?: () => void;
};

export function CreateEventActions({ canContinue, onContinue, onSkip }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.actions}>
      {onSkip ? (
        <Pressable
          onPress={onSkip}
          accessibilityRole="button"
          hitSlop={8}
          style={styles.skipButton}
        >
          <Text style={styles.skipLabel}>{t('createEvent.skip')}</Text>
        </Pressable>
      ) : null}
      <Button
        title={t('createEvent.continue')}
        onPress={onContinue}
        disabled={!canContinue}
        style={[styles.continue, !canContinue && styles.continueDisabled]}
        textStyle={!canContinue ? styles.continueDisabledText : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  skipButton: {
    paddingHorizontal: 30,
  },
  skipLabel: {
    color: colors.accent[500],
    fontFamily: fontFamilies.bold,
    fontSize: 18,
    fontWeight: '700',
  },
  continue: {
    flex: 1,
    opacity: 1,
  },
  continueDisabled: {
    backgroundColor: colors.background.elevated,
    opacity: 1,
  },
  continueDisabledText: {
    color: colors.neutral.secondary,
  },
});
