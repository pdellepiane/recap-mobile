import { FinishedChallengeOptionResult } from '../components/finished/FinishedChallengeOptionResult';
import { FinishedChallengePromptCard } from '../components/finished/FinishedChallengePromptCard';
import { useFinishedChallengeQuizScreen } from '../hooks/useFinishedChallengeQuizScreen';
import { useTranslation } from '@/src/i18n';
import { BackButton, ScreenLoading, ScreenNotFoundFallback, colors } from '@/src/ui';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  eventId: string;
  challengeId: string;
  challengeNumber: number;
};

export function FinishedChallengeQuizScreenPage({ eventId, challengeId, challengeNumber }: Props) {
  const { t } = useTranslation();
  const screen = useFinishedChallengeQuizScreen({ eventId, challengeId });

  if (screen.loading) {
    return <ScreenLoading />;
  }

  if (!screen.result) {
    return (
      <ScreenNotFoundFallback
        title={t('challenges.finishedUnavailable')}
        onBackPress={screen.onBack}
      />
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <BackButton accessibilityLabel={t('common.back')} style={styles.back} />
        <FinishedChallengePromptCard
          tone="quiz"
          kicker={t('challenges.finishedQuestionKicker')}
          question={screen.result.question}
        />
        <View style={styles.options}>
          {screen.result.options.map((option) => (
            <FinishedChallengeOptionResult
              key={option.id}
              label={option.label}
              percent={option.percent}
              count={option.count}
              isCorrect={option.isCorrect}
              guests={option.guests}
              onPressGuests={
                option.guests.length > 0
                  ? () => screen.onOpenOption(option.id, challengeNumber)
                  : undefined
              }
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  back: {
    marginBottom: 8,
  },
  options: {
    marginTop: 8,
  },
});
