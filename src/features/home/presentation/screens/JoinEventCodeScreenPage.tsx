import { JoinEventCodeCharInputs } from '../components/JoinEventCodeCharInputs';
import { useJoinEventCodeScreen } from '../hooks/useJoinEventCodeScreen';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { ScreenLoading, colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Ionicons } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Props = {
  initialCode?: string;
};

export function JoinEventCodeScreenPage({ initialCode }: Props) {
  const { t } = useTranslation();
  const {
    chars,
    code,
    hasError,
    activeIndex,
    errorMessage,
    isSubmitting,
    isAutoJoining,
    onCodeChange,
    goBack,
  } = useJoinEventCodeScreen({ t, initialCode });

  if (isAutoJoining && !hasError) {
    return <ScreenLoading />;
  }

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <Pressable
        onPress={goBack}
        accessibilityRole="button"
        accessibilityLabel={t('common.back')}
        hitSlop={10}
        style={({ pressed }) => [styles.back, pressed && styles.pressed]}
      >
        <Ionicons name="arrow-back" size={22} color={colors.neutral.primary} />
      </Pressable>

      <View style={styles.iconWrap}>
        <Image source={images.home.invitationCodeMark} style={styles.mark} resizeMode="contain" />
      </View>

      <Text style={styles.title}>{t('home.joinEventCodeScreenTitle')}</Text>

      <JoinEventCodeCharInputs
        chars={chars}
        value={code}
        hasError={hasError}
        activeIndex={activeIndex}
        editable={!isSubmitting}
        onChangeText={onCodeChange}
      />

      {hasError ? <Text style={styles.errorText}>{errorMessage}</Text> : <View style={styles.errorSlot} />}

      {isSubmitting ? (
        <View style={styles.submitting}>
          <ScreenLoading />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  back: {
    marginLeft: 16,
    marginTop: 8,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrap: {
    alignSelf: 'center',
    marginTop: 28,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mark: {
    width: 28,
    height: 28,
  },
  title: {
    marginTop: 22,
    marginBottom: 28,
    paddingHorizontal: 20,
    color: colors.neutral.primary,
    fontSize: 32,
    lineHeight: 38,
    fontFamily: fontFamilies.signikaMedium,
  },
  errorText: {
    color: colors.states.error,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 14,
    paddingHorizontal: 20,
    textAlign: 'center',
    fontFamily: fontFamilies.signikaRegular,
  },
  errorSlot: {
    height: 20,
    marginTop: 14,
  },
  pressed: {
    opacity: 0.82,
  },
  submitting: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.overlay.black55,
  },
});
