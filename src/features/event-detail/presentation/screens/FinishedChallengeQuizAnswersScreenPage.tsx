import { FinishedChallengeAnswerGuest } from '../components/finished/FinishedChallengeAnswerGuest';
import { FinishedChallengeAnswersHeader } from '../components/finished/FinishedChallengeAnswersHeader';
import { FinishedChallengeOptionResult } from '../components/finished/FinishedChallengeOptionResult';
import { useFinishedChallengeQuizAnswersScreen } from '../hooks/useFinishedChallengeQuizAnswersScreen';
import { useTranslation } from '@/src/i18n';
import { CloseButton, colors, ScreenLoading, ScreenNotFoundFallback } from '@/src/ui';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  eventId: string;
  challengeId: string;
  optionId: string;
};

export function FinishedChallengeQuizAnswersScreenPage({ eventId, challengeId, optionId }: Props) {
  const { t } = useTranslation();
  const screen = useFinishedChallengeQuizAnswersScreen({ eventId, challengeId, optionId });

  if (screen.loading) {
    return <ScreenLoading />;
  }

  if (!screen.result || !screen.option) {
    return (
      <ScreenNotFoundFallback
        title={t('challenges.finishedUnavailable')}
        onBackPress={screen.onClose}
      />
    );
  }

  const total = screen.result.totalAnswers;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <CloseButton
          onPress={screen.onClose}
          accessibilityLabel={t('common.close')}
          style={styles.close}
        />
        <FinishedChallengeAnswersHeader
          title={t('challenges.finishedResponses')}
          countLabel={t('challenges.finishedResponsesCount', { count: screen.option.count, total })}
        />
        <FinishedChallengeOptionResult
          label={screen.option.label}
          percent={screen.option.percent}
          count={screen.option.count}
          isCorrect={screen.option.isCorrect}
          guests={screen.option.guests}
          showGuests={false}
          compact
        />
        <View style={styles.list}>
          {screen.option.guests.map((guest, index) => (
            <FinishedChallengeAnswerGuest
              key={`${guest.id}-${index}`}
              name={guest.name}
              avatarUrl={guest.avatarUrl}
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
  close: {
    backgroundColor: 'transparent',
    alignSelf: 'flex-start',
    marginTop: 12,
    marginBottom: 12,
    marginLeft: -8,
  },
  list: {
    marginTop: 28,
    gap: 18,
  },
});
