import { ProfileAvatarPickerSheet } from '../components/ProfileAvatarPickerSheet';
import { ProfileDeleteAccountSheet } from '../components/ProfileDeleteAccountSheet';
import { ProfileFooter } from '../components/ProfileFooter';
import { ProfileHeader } from '../components/ProfileHeader';
import { ProfileMenuRow } from '../components/ProfileMenuRow';
import { useProfileScreen } from '../hooks/useProfileScreen';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { AppRefreshControl, colors, ScreenLoading } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

//
export const ProfileScreenPage = () => {
  const { t } = useTranslation();
  const {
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
  } = useProfileScreen();

  if (isLoading) {
    return <ScreenLoading />;
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
        refreshControl={<AppRefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />}
      >
        <ProfileHeader
          displayName={displayName}
          initials={initials}
          avatarUrl={avatarUrl}
          isUploadingAvatar={isUploadingAvatar}
          onChangeAvatar={openAvatarPickerSheet}
        />

        <Text style={styles.sectionTitle}>{t('profile.sectionAccount')}</Text>

        <ProfileMenuRow
          label={t('profile.menuAccount')}
          iconSource={images.profile.username}
          onPress={handleAccountPress}
        />

        <ProfileMenuRow
          label={t('profile.menuDeleteAccount')}
          iconSource={images.common.remove}
          onPress={openDeleteAccountSheet}
        />

        <Text style={styles.sectionTitle}>{t('profile.sectionOther')}</Text>

        <ProfileMenuRow
          label={t('profile.menuRate')}
          iconSource={images.profile.rateApp}
          onPress={handleRate}
        />

        <ProfileMenuRow
          label={t('profile.menuTermsAndConditions')}
          iconSource={images.profile.termsConditions}
          onPress={() =>
            handleOpenExternalLink('https://sinenvolturas.com/legal/terminos-y-condiciones')
          }
        />

        <ProfileMenuRow
          label={t('profile.menuPrivacyPolicy')}
          iconSource={images.profile.termsConditions}
          onPress={() =>
            handleOpenExternalLink('https://sinenvolturas.com/legal/politica-de-privacidad')
          }
        />

        <ProfileMenuRow
          label={t('profile.menuConsent')}
          iconSource={images.profile.termsConditions}
          onPress={() =>
            handleOpenExternalLink('https://sinenvolturas.com/legal/consentimiento-adicional')
          }
        />

        <ProfileMenuRow
          label={t('profile.menuComplaintsBook')}
          iconSource={images.profile.termsConditions}
          onPress={() => handleOpenExternalLink('https://pontureclamo.com/sinenvolturas/')}
        />

        <ProfileFooter
          version={version}
          apiTargetSuffix={apiTargetSuffix}
          isSigningOut={isSigningOut}
          onLogout={handleLogout}
        />
      </ScrollView>
      <ProfileAvatarPickerSheet
        visible={isAvatarPickerSheetOpen}
        onClose={closeAvatarPickerSheet}
        onPickFromCamera={pickAvatarFromCamera}
        onPickFromGallery={pickAvatarFromGallery}
      />
      <ProfileDeleteAccountSheet
        visible={isDeleteAccountSheetOpen}
        isDeleting={isDeletingAccount}
        onClose={closeDeleteAccountSheet}
        onConfirm={() => {
          void confirmDeleteAccount();
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background.primary,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontFamily: fontFamilies.signikaSemiBold,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    color: colors.neutral.secondary,
    marginTop: 10,
  },
  contentContainer: {
    paddingBottom: 30,
  },
});
