import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, SlideUpBottomModal, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export const ProfileDeleteAccountSheet = memo(function ProfileDeleteAccountSheet({
  visible,
  isDeleting,
  onClose,
  onConfirm,
}: Props) {
  const { t } = useTranslation();

  return (
    <SlideUpBottomModal visible={visible} onRequestClose={isDeleting ? () => undefined : onClose}>
      <CloseButton
        onPress={isDeleting ? () => undefined : onClose}
        style={styles.closeBtn}
        accessibilityLabel={t('common.close')}
      />
      <Text style={styles.title}>{t('profile.deleteAccountConfirmTitle')}</Text>
      <Text style={styles.body}>{t('profile.deleteAccountConfirmMessage')}</Text>
      <View style={styles.actions}>
        <Button
          title={t('profile.deleteAccountConfirmYes')}
          loading={isDeleting}
          loadingText={t('profile.deletingAccount')}
          onPress={onConfirm}
          style={styles.deleteButton}
          textStyle={styles.deleteButtonText}
          accessibilityLabel={t('profile.deleteAccountConfirmYes')}
        />
        <Button
          title={t('profile.deleteAccountConfirmNo')}
          variant="ghost"
          disabled={isDeleting}
          onPress={onClose}
          accessibilityLabel={t('profile.deleteAccountConfirmNo')}
        />
      </View>
    </SlideUpBottomModal>
  );
});

const styles = StyleSheet.create({
  closeBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
  },
  title: {
    color: colors.neutral.primary,
    fontSize: 28,
    lineHeight: 36,
    fontFamily: fontFamilies.medium,
    fontWeight: '500',
    marginTop: 50,
    marginBottom: 12,
  },
  body: {
    color: colors.neutral.secondary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '300',
    fontFamily: fontFamilies.signikaLight,
    marginBottom: 22,
  },
  actions: {
    gap: 8,
  },
  deleteButton: {
    backgroundColor: colors.states.error,
  },
  deleteButtonText: {
    color: colors.neutral.primary,
  },
});
