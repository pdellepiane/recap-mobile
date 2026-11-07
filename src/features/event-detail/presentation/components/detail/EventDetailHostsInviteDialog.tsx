import { LocalToastOverlay } from '../LocalToastOverlay';
import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, InputField, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

type Props = {
  visible: boolean;
  name: string;
  email: string;
  onChangeName: (value: string) => void;
  onChangeEmail: (value: string) => void;
  canSend: boolean;
  submitting: boolean;
  onSend: () => void;
  onClose: () => void;
};

export function EventDetailHostsInviteDialog({
  visible,
  name,
  email,
  onChangeName,
  onChangeEmail,
  canSend,
  submitting,
  onSend,
  onClose,
}: Props) {
  const { t } = useTranslation();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={styles.card} onPress={() => undefined} accessible={false}>
            <CloseButton
              accessibilityLabel={t('common.close')}
              onPress={onClose}
              style={styles.close}
            />
            <Text style={styles.title}>{t('eventDetail.hostsInviteTitle')}</Text>
            <Text style={styles.body}>{t('eventDetail.hostsInviteBody')}</Text>
            <InputField
              value={name}
              onChangeText={onChangeName}
              placeholder={t('eventDetail.hostsInviteNamePlaceholder')}
              autoCapitalize="words"
              returnKeyType="next"
              editable={!submitting}
              style={styles.name}
            />
            <InputField
              value={email}
              onChangeText={onChangeEmail}
              placeholder={t('eventDetail.hostsInviteEmailPlaceholder')}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="send"
              onSubmitEditing={onSend}
              editable={!submitting}
              style={styles.email}
            />
            <Button
              title={t('eventDetail.hostsInviteSend')}
              onPress={onSend}
              disabled={!canSend}
              loading={submitting}
              style={!canSend ? styles.sendDisabled : undefined}
              textStyle={!canSend ? styles.sendDisabledText : undefined}
            />
          </Pressable>
        </Pressable>
        {visible ? <LocalToastOverlay /> : null}
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  keyboard: {
    flex: 1,
  },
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
    marginBottom: 24,
  },
  name: {
    backgroundColor: colors.background.primary,
    borderColor: colors.transparent.white,
    borderRadius: 12,
    color: colors.neutral.primary,
    marginBottom: 12,
  },
  email: {
    backgroundColor: colors.background.primary,
    borderColor: colors.transparent.white,
    borderRadius: 12,
    color: colors.neutral.primary,
    marginBottom: 16,
  },
  sendDisabled: {
    backgroundColor: colors.background.secondary,
  },
  sendDisabledText: {
    color: colors.neutral.tertiary,
  },
});
