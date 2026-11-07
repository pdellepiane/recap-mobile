import { useFinishedChallengeQuizResult } from './useFinishedChallengeQuizResult';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useMemo } from 'react';

type Params = {
  eventId: string;
  challengeId: string;
  optionId: string;
};

export function useFinishedChallengeQuizAnswersScreen({ eventId, challengeId, optionId }: Params) {
  const { goBack } = useCoordinator();
  const { result, loading } = useFinishedChallengeQuizResult({ eventId, challengeId });
  const option = useMemo(
    () => result?.options.find((item) => item.id === optionId) ?? null,
    [optionId, result],
  );

  return {
    loading: loading && !option,
    result,
    option,
    onClose: goBack,
  };
}
