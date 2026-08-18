import { EventChallengeQuizResultCorrectCard } from './EventChallengeQuizResultCorrectCard';
import { EventChallengeQuizResultOutcomeIcon } from './EventChallengeQuizResultOutcomeIcon';
import { EventChallengeQuizResultWrongCard } from './EventChallengeQuizResultWrongCard';
import { images } from '@/src/assets';
import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  quizNumber: number;
  question: string;
  isOpen: boolean;
  isCorrect: boolean;
  hasCorrectAnswer: boolean;
  selectedLabel: string;
  answerOptions: string[];
  selectedIndex: number | null;
  correctIndex: number | null;
  pointsEarned: number;
  onOpenRanking: () => void;
};

export function EventChallengeQuizCompletedBody({
  quizNumber,
  question,
  isOpen,
  isCorrect,
  hasCorrectAnswer,
  selectedLabel,
  answerOptions,
  selectedIndex,
  correctIndex,
  pointsEarned,
  onOpenRanking,
}: Props) {
  const { t } = useTranslation();
  const rankingLabel = t('common.viewRanking');
  const showVerdict = hasCorrectAnswer && !isOpen;
  const showAsSuccess = !showVerdict || isCorrect;

  return (
    <View style={styles.resultContent}>
      <EventChallengeQuizResultOutcomeIcon isCorrect={showAsSuccess} />

      <Text style={[styles.resultChallenge, !showVerdict && styles.resultChallengeNoVerdict]}>
        {t('challenges.challengeNumberLabel', { n: quizNumber })}
      </Text>
      {showVerdict ? (
        <Text style={styles.resultTitle}>
          {isCorrect ? t('quiz.correct') : t('quiz.incorrect')}
        </Text>
      ) : null}

      {showAsSuccess ? (
        <EventChallengeQuizResultCorrectCard
          question={question}
          isOpen={isOpen}
          selectedLabel={selectedLabel}
          answerOptions={answerOptions}
          selectedIndex={selectedIndex}
          correctIndex={correctIndex}
        />
      ) : (
        <EventChallengeQuizResultWrongCard
          question={question}
          answerOptions={answerOptions}
          selectedIndex={selectedIndex}
          correctIndex={correctIndex}
        />
      )}

      <View
        style={[styles.pointsPill, !showAsSuccess && styles.pointsPillWrong]}
        pointerEvents="none"
      >
        <Text style={styles.pointsText}>
          {showAsSuccess
            ? t('quiz.pointsCorrect', { points: pointsEarned })
            : t('challenges.gotZeroPoints')}
        </Text>
      </View>

      <Button
        title={rankingLabel}
        onPress={onOpenRanking}
        accessibilityLabel={rankingLabel}
        style={styles.rankingBtn}
        rightIconSource={images.common.goToRight}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  resultContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  resultChallenge: {
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
    fontFamily: fontFamilies.signikaRegular,
    color: colors.background.primary,
    marginBottom: 10,
    marginTop: 10,
  },
  resultChallengeNoVerdict: {
    marginBottom: 18,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: '500',
    color: colors.background.primary,
    marginBottom: 18,
    fontFamily: fontFamilies.medium,
    lineHeight: 36,
    textAlign: 'center',
  },
  pointsPill: {
    width: '100%',
    height: 64,
    borderRadius: 16,
    backgroundColor: colors.brand[700],
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 25,
  },
  pointsPillWrong: { backgroundColor: colors.brand[500] },
  pointsText: {
    color: colors.neutral.primary,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
    fontFamily: fontFamilies.semiBold,
  },
  rankingBtn: {
    width: '100%',
    backgroundColor: colors.neutral.primary,
  },
});
