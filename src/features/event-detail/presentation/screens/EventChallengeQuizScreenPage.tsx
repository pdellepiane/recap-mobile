import { EventChallengeQuizCompletedView } from '../components/quiz/EventChallengeQuizCompletedView';
import { EventChallengeQuizUnavailableView } from '../components/quiz/EventChallengeQuizUnavailableView';
import { EventChallengeQuizView } from '../components/quiz/EventChallengeQuizView';
import { useEventChallengeQuizScreen } from '../hooks/useEventChallengeQuizScreen';
import { useTranslation } from '@/src/i18n';

type Props = {
  eventId: string;
  challengeId: string;
  challengeNumber?: number;
};

export function EventChallengeQuizScreenPage({ eventId, challengeId, challengeNumber }: Props) {
  const {
    quiz,
    isOpen,
    selectedIndex,
    textAnswer,
    showResult,
    canFinish,
    isSubmitting,
    isCorrect,
    hasCorrectAnswer,
    selectedLabel,
    pointsEarned,
    contentTopInset,
    onCloseResult,
    onOpenRanking,
    onToggleOption,
    onChangeTextAnswer,
    onFinish,
  } = useEventChallengeQuizScreen({ eventId, challengeId, challengeNumber });
  const { t } = useTranslation();

  if (!quiz) {
    return <EventChallengeQuizUnavailableView contentTopInset={contentTopInset} />;
  }

  if (showResult) {
    return (
      <EventChallengeQuizCompletedView
        quizNumber={quiz.number}
        question={quiz.question}
        isOpen={isOpen}
        isCorrect={isCorrect}
        hasCorrectAnswer={hasCorrectAnswer}
        selectedLabel={selectedLabel}
        answerOptions={quiz.options}
        selectedIndex={selectedIndex}
        correctIndex={quiz.correctIndex}
        pointsEarned={pointsEarned}
        onClose={onCloseResult}
        onOpenRanking={onOpenRanking}
      />
    );
  }

  return (
    <EventChallengeQuizView
      kicker={t('challenges.challengeNumberLabel', { n: quiz.number })}
      question={quiz.question}
      isOpen={isOpen}
      answerOptions={quiz.options}
      selectedIndex={selectedIndex}
      textAnswer={textAnswer}
      textAnswerPlaceholder={t('quiz.openAnswerPlaceholder')}
      canFinish={canFinish}
      isSubmitting={isSubmitting}
      onToggleOption={onToggleOption}
      onChangeTextAnswer={onChangeTextAnswer}
      onFinish={onFinish}
    />
  );
}
