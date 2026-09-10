import { usePhotoCreateDraft } from '../context/PhotoCreateDraftContext';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef } from 'react';
import { InteractionManager } from 'react-native';
import type { TextInput } from 'react-native';

type Params = {
  eventId: string;
};

export function useEventChallengePhotoCreateScreenPage({ eventId: _eventId }: Params) {
  const { goBack } = useCoordinator();
  const inputRef = useRef<TextInput>(null);
  const photoDraft = usePhotoCreateDraft();

  const { composerOpen, isPublishing } = photoDraft;

  useFocusEffect(
    useCallback(() => {
      if (!composerOpen) {
        return undefined;
      }
      const task = InteractionManager.runAfterInteractions(() => {
        inputRef.current?.focus();
      });
      return () => task.cancel();
    }, [composerOpen]),
  );

  const canCommitDraft = photoDraft.draft.trim().length > 0 && !isPublishing;

  return {
    inputRef,
    canCommitDraft,
    goBack,
    ...photoDraft,
  };
}
