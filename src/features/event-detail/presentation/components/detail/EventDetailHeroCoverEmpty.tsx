import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { Button, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { memo } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  onEditCover: () => void;
};

export const EventDetailHeroCoverEmpty = memo(function EventDetailHeroCoverEmpty({
  onEditCover,
}: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.coverEmpty}>
      <View style={styles.iconFrame}>
        <Ionicons name="image-outline" size={26} color={colors.neutral.primary} />
      </View>
      <Text style={styles.coverEmptyLabel}>{t('eventDetail.uploadCover')}</Text>
      <Button
        title={t('eventDetail.uploadImage')}
        onPress={onEditCover}
        size="sm"
        accessibilityLabel={t('eventDetail.uploadImage')}
        style={styles.coverUpload}
        textStyle={styles.coverUploadText}
        leftIcon={
          <Image source={images.common.upload} style={styles.uploadIcon} resizeMode="contain" />
        }
      />
    </View>
  );
});

const styles = StyleSheet.create({
  coverEmpty: {
    alignItems: 'center',
    gap: 12,
    zIndex: 1,
  },
  iconFrame: {
    width: 48,
    height: 48,
    borderRadius: 56,
    backgroundColor: colors.neutral.disabled,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadIcon: {
    width: 12.5,
    height: 12.5,
  },
  coverEmptyLabel: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.regular,
    fontSize: 20,
    fontWeight: '400',
    lineHeight: 28,
  },
  coverUpload: {
    height: 32,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  coverUploadText: {
    fontFamily: fontFamilies.medium,
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    letterSpacing: 0.4,
  },
});
