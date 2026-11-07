import { FinishedChallengePhotoViewerScreenPage } from '@/src/features/event-detail/presentation/screens/FinishedChallengePhotoViewerScreenPage';
import { useLocalSearchParams } from 'expo-router';

function firstString(value: string | string[] | undefined): string | undefined {
  if (value === undefined) {
    return undefined;
  }
  return Array.isArray(value) ? value[0] : value;
}

export default function FinishedChallengePhotoResultRoute() {
  const { id, challengeId, mediaId, challengeNumber } = useLocalSearchParams<{
    id?: string | string[];
    challengeId?: string | string[];
    mediaId?: string | string[];
    challengeNumber?: string | string[];
  }>();
  const number = Number(firstString(challengeNumber));

  return (
    <FinishedChallengePhotoViewerScreenPage
      eventId={firstString(id) ?? ''}
      challengeId={firstString(challengeId) ?? ''}
      mediaId={firstString(mediaId) ?? ''}
      challengeNumber={Number.isFinite(number) ? number : 1}
    />
  );
}
