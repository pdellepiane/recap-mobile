import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  headline: string;
};

/** Elevated card with the PREGUNTA chip and the question text. */
export function EventRecapChallengeQuestionHeader({ headline }: Props) {
  const { t } = useTranslation();

  return (
    <View style={styles.card}>
      <Image
        source={images.eventDetail.recapStories.challenges.openBg}
        style={styles.bg}
        resizeMode="cover"
        accessibilityElementsHidden
      />
      <View style={styles.chip}>
        <Image
          source={images.eventDetail.recapStories.challenges.chipIcon}
          style={styles.chipIcon}
          resizeMode="contain"
          accessibilityElementsHidden
        />
        <Text style={styles.chipLabel}>{t('recap.preguntaChip')}</Text>
      </View>
      {headline ? (
        <Text style={styles.headline} numberOfLines={3}>
          {headline}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    paddingHorizontal: 16,
    paddingBottom: 14,
    borderRadius: 16,
    backgroundColor: colors.background.elevated,
    alignItems: 'center',
  },
  bg: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
  },
  chipIcon: {
    width: 16,
    height: 16,
    tintColor: colors.accent[400],
  },
  chipLabel: {
    color: colors.accent[400],
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },
  headline: {
    marginTop: 8,
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 28,
    fontWeight: '500',
    lineHeight: 36,
    textAlign: 'center',
  },
});
