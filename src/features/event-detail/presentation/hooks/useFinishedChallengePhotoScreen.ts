import { getEventChallenges } from '../../data/eventChallenges';
import { photoResultForChallenge } from '../../data/finishedChallengeResults';
import { useFinishedChallengeSnapshot } from './useFinishedChallengeSnapshot';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useMemo } from 'react';

type Params = {
  eventId: string;
  challengeId: string;
  challengeNumber: number;
};

export function useFinishedChallengePhotoScreen({ eventId, challengeId, challengeNumber }: Params) {
  const { goBack, goToEventChallengePhotoResult } = useCoordinator();
  const { snapshot, loading } = useFinishedChallengeSnapshot(eventId);
  const fallbackQuestion = useMemo(() => {
    const challenge = getEventChallenges(eventId).find((item) => item.id === challengeId);
    return challenge?.question?.trim() || challenge?.title?.trim() || '';
  }, [challengeId, eventId]);
  const result = useMemo(
    () => photoResultForChallenge(snapshot, challengeId, fallbackQuestion),
    [challengeId, fallbackQuestion, snapshot],
  );

  return {
    loading: loading && !result,
    result,
    onBack: goBack,
    onOpenPhoto: (mediaId: string) => {
      goToEventChallengePhotoResult(eventId, challengeId, mediaId, challengeNumber);
    },
  };
}
