import { EventDetailTab } from '../../../../navigation/eventDetailTabs';
import { showChallengeAnswerErrorAlert } from '../../data/challengeAnswerErrorMessage';
import { getEventChallengeQuiz } from '../../data/eventChallengeQuiz';
import { getEventChallenges } from '../../data/eventChallenges';
import {
  recordEventChallengeCompletion,
  recordGlobalChallengeCompletion,
} from '../../data/eventChallengesCompletionStore';
import { emitEventChallengesListRefresh } from '../../data/eventChallengesListRefresh';
import { emitEventDetailTabSwitch } from '../../data/eventDetailTabSwitch';
import analytics from '@/src/core/analytics';
import { eventRepository } from '@/src/core/di/container';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Params = {
  eventId: string;
  challengeId: string;
  challengeNumber?: number;
};

/**
 * Owns quiz interaction/result state and related navigation handlers.
 */
export function useEventChallengeQuizScreen({ eventId, challengeId }: Params) {
  const insets = useSafeAreaInsets();
  const { goBack } = useCoordinator();
  const { t } = useTranslation();
  const quiz = useMemo(() => getEventChallengeQuiz(challengeId), [challengeId]);
  const isOpen = quiz?.isOpen === true;
  const existingAnswerPoints = useMemo(() => {
    const challenge = getEventChallenges(eventId).find((row) => row.id === challengeId);
    return challenge?.remoteCompletedPoints;
  }, [eventId, challengeId]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [textAnswer, setTextAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pointsEarned, setPointsEarned] = useState(0);

  useEffect(() => {
    if (quiz?.priorTextAnswer) {
      setTextAnswer(quiz.priorTextAnswer);
    }
  }, [quiz?.priorTextAnswer]);

  useEffect(() => {
    if (existingAnswerPoints !== undefined) {
      setPointsEarned(existingAnswerPoints);
      setShowResult(true);
    }
  }, [existingAnswerPoints]);

  const canFinish =
    existingAnswerPoints === undefined &&
    quiz !== null &&
    !isSubmitting &&
    (isOpen ? textAnswer.trim().length > 0 : selectedIndex !== null);
  const hasCorrectAnswer =
    quiz != null && !isOpen && quiz.correctIndex != null && quiz.correctIndex >= 0;
  /** Open / ungraded answers are not marked wrong; MC with a correct option uses earned points. */
  const isCorrect =
    isOpen || !hasCorrectAnswer || (quiz !== null && selectedIndex !== null && pointsEarned > 0);
  const selectedLabel = isOpen
    ? textAnswer.trim() || quiz?.priorTextAnswer || ''
    : quiz !== null && selectedIndex !== null
      ? (quiz.options[selectedIndex] ?? '')
      : '';
  const contentTopInset = insets.top + 36;

  const markCompletion = useCallback(() => {
    recordGlobalChallengeCompletion(challengeId, pointsEarned);
    if (!eventId) {
      return;
    }
    recordEventChallengeCompletion(eventId, challengeId, pointsEarned);
  }, [challengeId, eventId, pointsEarned]);

  const onCloseResult = useCallback(() => {
    void analytics.trackEvent(analytics.events.tap_close_result, {
      what: 'quiz_result_closed',
      why: 'user_dismiss',
    });
    if (eventId) {
      markCompletion();
      emitEventChallengesListRefresh(eventId);
    }
    goBack();
  }, [eventId, goBack, markCompletion]);

  const onOpenRanking = useCallback(() => {
    void analytics.trackEvent(analytics.events.tap_event_ranking, {
      what: 'ranking_opened',
      why: 'user_competition_view',
    });
    if (eventId) {
      markCompletion();
      emitEventChallengesListRefresh(eventId);
      emitEventDetailTabSwitch(eventId, EventDetailTab.Ranking);
    }
    goBack();
  }, [eventId, goBack, markCompletion]);

  const onToggleOption = useCallback(
    (idx: number) => {
      if (isSubmitting || existingAnswerPoints !== undefined || isOpen) {
        return;
      }
      setSelectedIndex((prev) => (prev === idx ? null : idx));
    },
    [existingAnswerPoints, isOpen, isSubmitting],
  );

  const onChangeTextAnswer = useCallback(
    (next: string) => {
      if (isSubmitting || existingAnswerPoints !== undefined) {
        return;
      }
      setTextAnswer(next);
    },
    [existingAnswerPoints, isSubmitting],
  );

  const onFinish = useCallback(async () => {
    if (existingAnswerPoints !== undefined || !quiz || isSubmitting) {
      return;
    }

    if (isOpen) {
      const trimmed = textAnswer.trim();
      if (!trimmed) {
        return;
      }
      void analytics.trackEvent(analytics.events.tap_quiz_challenge_submit, {
        what: 'open_quiz_submitted',
        why: 'user_challenge_completion',
      });
      setIsSubmitting(true);
      try {
        const result = await eventRepository.submitEventChallengeAnswer(eventId, challengeId, {
          text_answer: trimmed,
        });
        if (!result) {
          showChallengeAnswerErrorAlert(null, t);
          return;
        }
        setPointsEarned(result.points);
        setShowResult(true);
      } catch (e) {
        showChallengeAnswerErrorAlert(e, t);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    if (selectedIndex === null) {
      return;
    }

    const optionId = quiz.optionIds[selectedIndex];
    if (optionId == null) {
      showChallengeAnswerErrorAlert(null, t);
      return;
    }

    void analytics.trackEvent(analytics.events.tap_quiz_challenge_vote, {
      what: 'multiple_choice_voted',
      why: 'user_challenge_completion',
    });

    setIsSubmitting(true);
    try {
      const result = await eventRepository.submitEventChallengeAnswer(eventId, challengeId, {
        event_challenge_option_id: optionId,
      });
      if (!result) {
        showChallengeAnswerErrorAlert(null, t);
        return;
      }
      setPointsEarned(result.points);
      setShowResult(true);
    } catch (e) {
      showChallengeAnswerErrorAlert(e, t);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    challengeId,
    eventId,
    existingAnswerPoints,
    isOpen,
    isSubmitting,
    quiz,
    selectedIndex,
    t,
    textAnswer,
  ]);

  return {
    goBack,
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
  };
}
