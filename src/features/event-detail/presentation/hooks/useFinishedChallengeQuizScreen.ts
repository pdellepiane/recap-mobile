import { useFinishedChallengeQuizResult } from './useFinishedChallengeQuizResult';
import { useCoordinator } from '@/src/navigation/useCoordinator';

type Params = {
  eventId: string;
  challengeId: string;
};

export function useFinishedChallengeQuizScreen({ eventId, challengeId }: Params) {
  const { goBack, goToEventChallengeQuizAnswers } = useCoordinator();
  const { result, loading } = useFinishedChallengeQuizResult({ eventId, challengeId });

  return {
    loading: loading && !result,
    result,
    onBack: goBack,
    onOpenOption: (optionId: string, challengeNumber: number) => {
      goToEventChallengeQuizAnswers(eventId, challengeId, optionId, challengeNumber);
    },
  };
}
