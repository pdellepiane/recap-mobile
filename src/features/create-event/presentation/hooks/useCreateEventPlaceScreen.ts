import { useCreateEventPlaceFields } from './useCreateEventPlaceFields';
import { updateCreateEventDraft } from '@/src/features/create-event/data/createEventDraft';
import { useCoordinator } from '@/src/navigation/useCoordinator';

export function useCreateEventPlaceScreen(confirmOnly = false) {
  const { goBack, goToCreateEventCover } = useCoordinator();
  const fields = useCreateEventPlaceFields();

  const onContinue = () => {
    if (!fields.commit()) {
      return;
    }
    if (confirmOnly) {
      goBack();
      return;
    }
    goToCreateEventCover();
  };

  const onSkip = () => {
    updateCreateEventDraft({ place: null });
    goToCreateEventCover();
  };

  return {
    ...fields,
    onContinue,
    onSkip,
  };
}
