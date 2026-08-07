import { useProfile } from './useProfile';
import { useProfileAvatarUpload } from './useProfileAvatarUpload';
import { apiTargetSuffix } from '@/src/core/config/appEnvironment';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { initialsFromFullName } from '@/src/ui/HostInitialsAvatar';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import * as StoreReview from 'expo-store-review';
import { useCallback, useMemo, useState } from 'react';
import { Alert, Platform } from 'react-native';

/**
 * Profile menu screen orchestration: profile data, logout, and menu actions.
 */
export function useProfileScreen() {
  const { t } = useTranslation();
  const { profile, isLoading } = useProfile();
  const { logout, deleteAccount, refreshUser } = useAuth();
  const { goToProfileEdit } = useCoordinator();
  const {
    isAvatarPickerSheetOpen,
    isUploadingAvatar,
    openAvatarPickerSheet,
    closeAvatarPickerSheet,
    pickAvatarFromCamera,
    pickAvatarFromGallery,
  } = useProfileAvatarUpload();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isDeleteAccountSheetOpen, setIsDeleteAccountSheetOpen] = useState(false);
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const displayName = profile?.name ?? '-';
  const avatarUrl = profile?.avatarUrl;
  const initials = useMemo(() => initialsFromFullName(displayName), [displayName]);

  const version = useMemo(() => {
    const v = Constants.expoConfig?.version;
    if (!v) return 'unknown';
    return String(v);
  }, []);

  const performLogout = useCallback(async () => {
    setIsSigningOut(true);
    try {
      await logout();
    } finally {
      setIsSigningOut(false);
    }
  }, [logout]);

  const handleLogout = useCallback(() => {
    Alert.alert(t('profile.logoutConfirmTitle'), t('profile.logoutConfirmMessage'), [
      { text: t('profile.logoutConfirmNo'), style: 'cancel' },
      {
        text: t('profile.logoutConfirmYes'),
        style: 'destructive',
        onPress: () => {
          void performLogout();
        },
      },
    ]);
  }, [performLogout, t]);

  const openDeleteAccountSheet = useCallback(() => {
    if (isDeletingAccount || isSigningOut) {
      return;
    }
    setIsDeleteAccountSheetOpen(true);
  }, [isDeletingAccount, isSigningOut]);

  const closeDeleteAccountSheet = useCallback(() => {
    if (isDeletingAccount) {
      return;
    }
    setIsDeleteAccountSheetOpen(false);
  }, [isDeletingAccount]);

  const confirmDeleteAccount = useCallback(async () => {
    if (isDeletingAccount) {
      return;
    }
    setIsDeletingAccount(true);
    try {
      await deleteAccount();
      setIsDeleteAccountSheetOpen(false);
    } catch {
      Alert.alert(t('profile.deleteAccountError'));
    } finally {
      setIsDeletingAccount(false);
    }
  }, [deleteAccount, isDeletingAccount, t]);

  const handleAccountPress = useCallback(() => {
    goToProfileEdit();
  }, [goToProfileEdit]);

  const handleRate = useCallback(async () => {
    if (Platform.OS === 'web') {
      return;
    }
    try {
      // Expo Store Review shows the native rating prompt.
      await StoreReview.requestReview();
    } catch {
      // Best-effort: if the prompt can't be shown, we don't block the user.
    }
  }, []);

  const handleOpenExternalLink = useCallback(async (url: string) => {
    await Linking.openURL(url);
  }, []);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refreshUser();
    } finally {
      setIsRefreshing(false);
    }
  }, [refreshUser]);

  return {
    isLoading,
    isRefreshing,
    isSigningOut,
    isDeleteAccountSheetOpen,
    isDeletingAccount,
    displayName,
    initials,
    avatarUrl,
    isUploadingAvatar,
    openAvatarPickerSheet,
    isAvatarPickerSheetOpen,
    closeAvatarPickerSheet,
    pickAvatarFromCamera,
    pickAvatarFromGallery,
    version,
    apiTargetSuffix,
    handleLogout,
    openDeleteAccountSheet,
    closeDeleteAccountSheet,
    confirmDeleteAccount,
    handleAccountPress,
    handleRate,
    handleOpenExternalLink,
    handleRefresh,
  };
}
