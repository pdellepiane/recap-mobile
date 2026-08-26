import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { CloseButton, SlideUpBottomModal, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { memo } from 'react';
import { Image, ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';

type OptionProps = {
  label: string;
  iconSource: ImageSourcePropType;
  onPress: () => void;
};

const ProfileAvatarPickerOption = memo(function ProfileAvatarPickerOption({
  label,
  iconSource,
  onPress,
}: OptionProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={styles.rowIconWrap}>
        <Image source={iconSource} style={styles.rowIcon} resizeMode="contain" />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
    </Pressable>
  );
});

type Props = {
  visible: boolean;
  onClose: () => void;
  onPickFromCamera: () => void;
  onPickFromGallery: () => void;
};

export const ProfileAvatarPickerSheet = memo(function ProfileAvatarPickerSheet({
  visible,
  onClose,
  onPickFromCamera,
  onPickFromGallery,
}: Props) {
  const { t } = useTranslation();

  return (
    <SlideUpBottomModal visible={visible} onRequestClose={onClose}>
      <CloseButton
        onPress={onClose}
        style={styles.closeBtn}
        accessibilityLabel={t('common.close')}
      />
      <Text style={styles.title}>{t('profile.avatarPickerTitle')}</Text>
      <ProfileAvatarPickerOption
        label={t('common.takePhoto')}
        iconSource={images.common.camera.icon}
        onPress={onPickFromCamera}
      />
      <ProfileAvatarPickerOption
        label={t('common.openPhotoGallery')}
        iconSource={images.common.camera.gallery}
        onPress={onPickFromGallery}
      />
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
    fontSize: 22,
    lineHeight: 30,
    fontFamily: fontFamilies.medium,
    fontWeight: '500',
    marginTop: 44,
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 4,
  },
  rowPressed: {
    backgroundColor: colors.background.primaryOpacity5,
  },
  rowIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.background.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowIcon: {
    width: 20,
    height: 20,
    tintColor: colors.neutral.primary,
  },
  rowLabel: {
    flex: 1,
    marginLeft: 14,
    color: colors.neutral.primary,
    fontSize: 18,
    lineHeight: 24,
    fontFamily: fontFamilies.signikaRegular,
  },
});
