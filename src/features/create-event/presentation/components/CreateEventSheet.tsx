import { CreateEventChoice } from './CreateEventChoice';
import { CreateEventSheetIcon } from './CreateEventSheetIcon';
import { useTranslation } from '@/src/i18n';
import { SlideUpBottomModal, colors } from '@/src/ui';
import { memo } from 'react';
import { StyleSheet } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  onJoinEvent: () => void;
  onCreateEvent: () => void;
  createBusy?: boolean;
};

export const CreateEventSheet = memo(function CreateEventSheet({
  visible,
  onClose,
  onJoinEvent,
  onCreateEvent,
  createBusy = false,
}: Props) {
  const { t } = useTranslation();

  return (
    <SlideUpBottomModal visible={visible} onRequestClose={onClose} sheetStyle={styles.sheet}>
      <CreateEventChoice
        tone="join"
        title={t('createEvent.haveEvent')}
        onPress={onJoinEvent}
        disabled={createBusy}
        icon={<CreateEventSheetIcon tone="join" />}
      />
      <CreateEventChoice
        tone="create"
        title={t('createEvent.newEvent')}
        onPress={onCreateEvent}
        busy={createBusy}
        icon={<CreateEventSheetIcon tone="create" />}
      />
    </SlideUpBottomModal>
  );
});

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.background.secondary,
  },
});
