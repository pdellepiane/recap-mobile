import { LocalToastOverlay } from '../LocalToastOverlay';
import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  name: string;
  submitting: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function EventDetailHostsRemoveDialog({
  visible,
  name,
  submitting,
  onConfirm,
  onClose,
}: Props) {
  const { t } = useTranslation();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={submitting ? undefined : onClose}>
        <Pressable style={styles.card} onPress={() => undefined} accessible={false}>
          <CloseButton
            accessibilityLabel={t('common.close')}
            onPress={submitting ? () => undefined : onClose}
            style={styles.close}
          />
          <Text style={styles.title}>{t('eventDetail.hostsRemoveTitle', { name })}</Text>
          <Text style={styles.body}>{t('eventDetail.hostsRemoveBody')}</Text>
          <View style={styles.actions}>
            <Button
              title={t('eventDetail.hostsRemoveConfirm')}
              onPress={onConfirm}
              loading={submitting}
              loadingText={t('eventDetail.hostsRemoving')}
              disabled={submitting}
              style={styles.confirm}
              textStyle={styles.confirmText}
              accessibilityLabel={t('eventDetail.hostsRemoveConfirm')}
            />
            <Button
              title={t('eventDetail.hostsRemoveCancel')}
              onPress={onClose}
              disabled={submitting}
              variant="ghost"
              accessibilityLabel={t('eventDetail.hostsRemoveCancel')}
            />
          </View>
        </Pressable>
      </Pressable>
      {visible ? <LocalToastOverlay /> : null}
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
    paddingTop: 28,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  close: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 36,
    height: 36,
    backgroundColor: colors.background.primary,
  },
  title: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 24,
    lineHeight: 32,
    fontWeight: '500',
    paddingRight: 48,
    marginTop: 28,
  },
  body: {
    color: colors.neutral.secondary,
    fontFamily: fontFamilies.signikaLight,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '300',
    marginTop: 12,
    marginBottom: 28,
  },
  actions: {
    gap: 8,
  },
  confirm: {
    backgroundColor: colors.states.error,
    height: 52,
    paddingVertical: 0,
  },
  confirmText: {
    color: colors.neutral.primary,
  },
});
