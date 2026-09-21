import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, SlideUpBottomModal, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

type Props = {
  visible: boolean;
  /** True when the current recap group is shown to guests (sheet offers hide). */
  isGroupVisibleToGuests: boolean;
  isSubmitting: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export const EventRecapVisibilitySheet = memo(function EventRecapVisibilitySheet({
  visible,
  isGroupVisibleToGuests,
  isSubmitting,
  onClose,
  onConfirm,
}: Props) {
  const { t } = useTranslation();
  const title = t(isGroupVisibleToGuests ? 'recap.hideSectionTitle' : 'recap.showSectionTitle');
  const body = t(isGroupVisibleToGuests ? 'recap.hideSectionBody' : 'recap.showSectionBody');
  const confirmLabel = t(
    isGroupVisibleToGuests ? 'recap.hideSectionConfirm' : 'recap.showSectionConfirm',
  );
  const cancelLabel = t('recap.visibilityCancel');

  return (
    <SlideUpBottomModal visible={visible} onRequestClose={isSubmitting ? () => undefined : onClose}>
      <CloseButton
        onPress={isSubmitting ? () => undefined : onClose}
        style={styles.closeBtn}
        accessibilityLabel={t('common.close')}
      />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <View style={styles.actions}>
        <Button
          title={cancelLabel}
          variant="ghost"
          disabled={isSubmitting}
          onPress={onClose}
          textStyle={styles.cancelText}
          accessibilityLabel={cancelLabel}
        />
        <Button
          title={confirmLabel}
          loading={isSubmitting}
          disabled={isSubmitting}
          onPress={onConfirm}
          style={styles.confirmBtn}
          accessibilityLabel={confirmLabel}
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
    paddingRight: 48,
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  cancelText: {
    color: colors.accent[500],
    fontFamily: fontFamilies.signikaMedium,
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 20,
  },
  confirmBtn: {
    minWidth: 148,
    height: 56,
    paddingHorizontal: 28,
    borderRadius: 16,
  },
});
