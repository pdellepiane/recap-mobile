import { authRepository } from '@/src/core/di/container';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { useTranslation } from '@/src/i18n';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { Alert, Platform } from 'react-native';

const AVATAR_PICKER_OPTIONS: ImagePicker.ImagePickerOptions = {
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.9,
};

/**
 * Avatar upload: bottom sheet → camera or gallery → POST /api/user/avatar.
 */
export function useProfileAvatarUpload() {
  const { t } = useTranslation();
  const { refreshUser } = useAuth();
  const [isAvatarPickerSheetOpen, setIsAvatarPickerSheetOpen] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const openAvatarPickerSheet = useCallback(() => {
    if (isUploadingAvatar) {
      return;
    }
    setIsAvatarPickerSheetOpen(true);
  }, [isUploadingAvatar]);

  const closeAvatarPickerSheet = useCallback(() => {
    setIsAvatarPickerSheetOpen(false);
  }, []);

  const uploadAvatarUri = useCallback(
    async (uri: string) => {
      setIsUploadingAvatar(true);
      try {
        await authRepository.uploadAvatar(uri);
        await refreshUser();
      } catch {
        Alert.alert(t('profile.updateError'));
      } finally {
        setIsUploadingAvatar(false);
      }
    },
    [refreshUser, t],
  );

  const pickAvatarFromGallery = useCallback(async () => {
    closeAvatarPickerSheet();
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('profile.avatarPermissionTitle'), t('profile.avatarPermissionMessage'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync(AVATAR_PICKER_OPTIONS);
    if (result.canceled || !result.assets?.[0]?.uri) {
      return;
    }
    await uploadAvatarUri(result.assets[0].uri);
  }, [closeAvatarPickerSheet, t, uploadAvatarUri]);

  const pickAvatarFromCamera = useCallback(async () => {
    closeAvatarPickerSheet();
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(t('camera.permissionTitle'), t('camera.permissionMessage'));
        return;
      }
      const result = await ImagePicker.launchCameraAsync(AVATAR_PICKER_OPTIONS);
      if (result.canceled || !result.assets?.[0]?.uri) {
        return;
      }
      await uploadAvatarUri(result.assets[0].uri);
    } catch (e) {
      const msg = e instanceof Error ? e.message : t('camera.openFailedGeneric');
      if (Platform.OS === 'web') {
        Alert.alert(t('camera.unavailableWebTitle'), t('camera.unavailableWebMessage'));
      } else {
        Alert.alert(t('camera.openFailedTitle'), `${msg}${t('camera.openFailedBodySuffix')}`);
      }
    }
  }, [closeAvatarPickerSheet, t, uploadAvatarUri]);

  return {
    isAvatarPickerSheetOpen,
    isUploadingAvatar,
    openAvatarPickerSheet,
    closeAvatarPickerSheet,
    pickAvatarFromCamera,
    pickAvatarFromGallery,
  };
};
