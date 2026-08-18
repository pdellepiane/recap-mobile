import { useProfileEditScreen } from '../hooks/useProfileEditScreen';
import { useTranslation } from '@/src/i18n';
import { BackButton, Button, colors, Form, InputField, ScreenLoading } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { StyleSheet, Text, View } from 'react-native';

export const ProfileEditScreenPage = () => {
  const { t } = useTranslation();
  const {
    isLoading,
    email,
    firstName,
    lastName,
    setFirstName,
    setLastName,
    isSaving,
    canSave,
    handleSave,
    handleGoBack,
  } = useProfileEditScreen();

  if (isLoading) {
    return <ScreenLoading />;
  }

  return (
    <Form>
      <View style={styles.content}>
        <BackButton onPress={handleGoBack} style={styles.backButton} />
        <Text style={styles.title}>{t('profile.accountTitle')}</Text>

        <InputField
          value={firstName}
          onChangeText={setFirstName}
          placeholder={t('profile.firstNamePlaceholder')}
          autoCapitalize="words"
        />
        <InputField
          value={lastName}
          onChangeText={setLastName}
          placeholder={t('profile.lastNamePlaceholder')}
          autoCapitalize="words"
        />
        <InputField
          value={email}
          onChangeText={() => undefined}
          placeholder={t('profile.email')}
          keyboardType="email-address"
          editable={false}
        />

        <Button
          title={t('profile.save')}
          loadingText={t('profile.saving')}
          loading={isSaving}
          disabled={!canSave}
          onPress={() => {
            void handleSave();
          }}
          style={styles.saveButton}
        />
      </View>
    </Form>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingTop: 10,
  },
  backButton: {
    marginLeft: -10,
  },
  title: {
    marginTop: 2,
    fontFamily: fontFamilies.semiBold,
    fontSize: 28,
    color: colors.neutral.primary,
    marginBottom: 22,
  },
  saveButton: {
    marginTop: 8,
  },
});
