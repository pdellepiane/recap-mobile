import { FinishedChallengeQuizScreenPage } from '@/src/features/event-detail/presentation/screens/FinishedChallengeQuizScreenPage';
import { useLocalSearchParams } from 'expo-router';

function firstString(value: string | string[] | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  return Array.isArray(value) ? value[0] : value;
}

export default function FinishedChallengeQuizResultsRoute() {
  const { id, challengeId, challengeNumber } = useLocalSearchParams<{
    id?: string | string[];
    challengeId?: string | string[];
    challengeNumber?: string | string[];
  }>();
  const number = Number(firstString(challengeNumber));

  return (
    <FinishedChallengeQuizScreenPage
      eventId={firstString(id) ?? ''}
      challengeId={firstString(challengeId) ?? ''}
      challengeNumber={Number.isFinite(number) ? number : 1}
    />
  );
}
