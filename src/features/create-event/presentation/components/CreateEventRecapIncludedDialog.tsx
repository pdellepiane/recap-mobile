import { CREATE_EVENT_RECAP_INCLUDED_GUESTS } from '@/src/features/create-event/data/createEventDraft';
import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Modal, Pressable, StyleSheet, Text } from 'react-native';

type Props = {
  visible: boolean;
  title?: string;
  body?: string;
  onClose: () => void;
};

export function CreateEventRecapIncludedDialog({ visible, title, body, onClose }: Props) {
  const { t } = useTranslation();
  const count = CREATE_EVENT_RECAP_INCLUDED_GUESTS;
  const heading = title ?? t('createEvent.recapIncludedTitle', { count });
  const message = body ?? t('createEvent.recapIncludedBody', { count });

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => undefined} accessible={false}>
          <CloseButton
            accessibilityLabel={t('common.close')}
            onPress={onClose}
            style={styles.close}
          />
          <Text style={styles.title}>{heading}</Text>
          <Text style={styles.body}>{message}</Text>
          <Button title={t('common.ok')} onPress={onClose} size="sm" style={styles.confirm} />
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay.black70,
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  card: {
    backgroundColor: colors.background.elevated,
    borderRadius: 32,
    paddingTop: 88,
    padding: 24,
  },
  close: {
    position: 'absolute',
    top: 24,
    right: 24,
  },
  title: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '500',
  },
  body: {
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 14,
    fontWeight: '300',
    lineHeight: 20,
    marginTop: 16,
    marginBottom: 40,
  },
  confirm: {
    height: 64,
  },
});
