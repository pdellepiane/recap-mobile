import { FinishedChallengeQuizAnswersScreenPage } from '@/src/features/event-detail/presentation/screens/FinishedChallengeQuizAnswersScreenPage';
import { useLocalSearchParams } from 'expo-router';

function firstString(value: string | string[] | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  return Array.isArray(value) ? value[0] : value;
}

export default function FinishedChallengeQuizAnswersRoute() {
  const { id, challengeId, optionId } = useLocalSearchParams<{
    id?: string | string[];
    challengeId?: string | string[];
    optionId?: string | string[];
  }>();

  return (
    <FinishedChallengeQuizAnswersScreenPage
      eventId={firstString(id) ?? ''}
      challengeId={firstString(challengeId) ?? ''}
      optionId={firstString(optionId) ?? ''}
    />
  );
}
