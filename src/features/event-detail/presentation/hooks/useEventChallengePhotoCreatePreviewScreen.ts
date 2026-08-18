import { usePhotoCreateDraft } from '../context/PhotoCreateDraftContext';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useCallback, useMemo } from 'react';

type Params = {
  challengeId: string;
};

export function useEventChallengePhotoCreatePreviewScreen({ challengeId }: Params) {
  const { goBack } = useCoordinator();
  const {
    addedChallenges,
    isEditMode,
    isPublishing,
    setChallengeTitle,
    deleteChallenge,
    restoreConsumedPhotoSuggestion,
    confirmSingleChallenge,
  } = usePhotoCreateDraft();

  const challenge = useMemo(
    () => addedChallenges.find((c) => c.id === challengeId),
    [addedChallenges, challengeId],
  );

  const onTitleChange = useCallback(
    (title: string) => {
      setChallengeTitle(challengeId, title);
    },
    [challengeId, setChallengeTitle],
  );

  const onTrash = useCallback(() => {
    if (!challenge || isEditMode) {
      return;
    }
    const toRestore = challenge.consumedSuggestion;
    deleteChallenge(challenge.id);
    if (toRestore) {
      restoreConsumedPhotoSuggestion(toRestore);
    }
    goBack();
  }, [challenge, deleteChallenge, goBack, isEditMode, restoreConsumedPhotoSuggestion]);

  const onConfirm = useCallback(() => {
    void confirmSingleChallenge(challengeId);
  }, [challengeId, confirmSingleChallenge]);

  const canConfirm = Boolean(challenge?.title.trim()) && !isPublishing;

  return {
    challenge,
    isEditMode,
    isPublishing,
    canConfirm,
    onTitleChange,
    onTrash: isEditMode ? undefined : onTrash,
    onConfirm,
  };
}
