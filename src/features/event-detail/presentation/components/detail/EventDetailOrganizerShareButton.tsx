import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { Button } from '@/src/ui';
import { memo } from 'react';
import { StyleSheet } from 'react-native';

type Props = {
  onPress: () => void;
};

/** Botón compartir del anfitrión en evento programado (día futuro). */
export const EventDetailOrganizerShareButton = memo(function EventDetailOrganizerShareButton({
  onPress,
}: Props) {
  const { t } = useTranslation();

  return (
    <Button
      title={t('eventDetail.shareEvent')}
      onPress={onPress}
      variant="brand"
      size="sm"
      accessibilityLabel={t('eventDetail.shareEvent')}
      rightIconSource={images.common.share}
      style={styles.shareBtn}
    />
  );
});

const styles = StyleSheet.create({
  shareBtn: {
    marginBottom: 24,
  },
});
