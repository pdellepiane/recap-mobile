import { useTranslation } from '@/src/i18n';
import { Button, CloseButton, SlideUpBottomModal, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { StyleSheet, Text } from 'react-native';

type Props = {
  visible: boolean;
  onClose: () => void;
  onGoToProfile: () => void;
};

export const EventDetailAlbumFaceSearchUploadSheet = memo(
  function EventDetailAlbumFaceSearchUploadSheet({ visible, onClose, onGoToProfile }: Props) {
    const { t } = useTranslation();

    return (
      <SlideUpBottomModal visible={visible} onRequestClose={onClose}>
        <CloseButton
          onPress={onClose}
          style={styles.closeBtn}
          accessibilityLabel={t('common.close')}
        />
        <Text style={styles.title}>{t('eventDetail.albumFaceSearchUploadTitle')}</Text>
        <Text style={styles.body}>{t('eventDetail.albumFaceSearchUploadBody')}</Text>
        <Button
          title={t('eventDetail.albumFaceSearchGoToProfile')}
          onPress={onGoToProfile}
          accessibilityLabel={t('eventDetail.albumFaceSearchGoToProfile')}
        />
      </SlideUpBottomModal>
    );
  },
);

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
    color: colors.neutral.primary,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '300',
    fontFamily: fontFamilies.signikaLight,
    marginBottom: 22,
  },
});
