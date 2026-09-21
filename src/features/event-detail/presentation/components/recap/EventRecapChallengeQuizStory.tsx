import { EventRecapChallengePercentRing } from './EventRecapChallengePercentRing';
import { images } from '@/src/assets/images';
import { useTranslation } from '@/src/i18n';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  question: string;
  correctLabel: string | null;
  percent: number | null;
  index: number;
};

/** Dark “El reto más difícil” quiz recap — question card, correct pill, percent ring. */
export function EventRecapChallengeQuizStory({ question, correctLabel, percent }: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[styles.root, { paddingTop: insets.top + 92, paddingBottom: insets.bottom + 108 }]}
    >
      <Image
        source={images.eventDetail.recapStories.challenges.quizSparkle}
        style={styles.sparkle}
        resizeMode="contain"
        accessibilityElementsHidden
      />
      <Image
        source={images.eventDetail.recapStories.challenges.quizUnion}
        style={styles.union}
        resizeMode="contain"
        accessibilityElementsHidden
      />

      <View style={styles.header}>
        <Text style={styles.title}>{t('recap.hardestTitle')}</Text>
        <Text style={styles.subtitle}>{t('recap.hardestSubtitle')}</Text>
      </View>

      <View style={styles.body}>
        <Image
          source={images.eventDetail.recapStories.challenges.quizSmiley}
          style={styles.smiley}
          resizeMode="contain"
          accessibilityElementsHidden
        />
        <View style={styles.card}>
          <Image
            source={images.eventDetail.recapStories.challenges.quizBg}
            style={styles.cardBg}
            resizeMode="cover"
            accessibilityElementsHidden
          />
          {question ? (
            <Text style={styles.question} numberOfLines={4}>
              {question}
            </Text>
          ) : null}
          {correctLabel ? (
            <View style={styles.answerPill}>
              <Image
                source={images.common.checkGreen}
                style={styles.check}
                resizeMode="contain"
                accessibilityElementsHidden
              />
              <Text style={styles.answerLabel} numberOfLines={2}>
                {correctLabel}
              </Text>
            </View>
          ) : null}
          {percent != null ? <EventRecapChallengePercentRing percent={percent} /> : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: colors.background.primary,
    paddingHorizontal: 22,
  },
  sparkle: {
    position: 'absolute',
    left: -20,
    bottom: '16%',
    width: 118,
    height: 118,
    zIndex: 2,
  },
  union: {
    position: 'absolute',
    right: -15,
    bottom: '10%',
    width: 108,
    height: 108,
    zIndex: 2,
  },
  header: {
    marginBottom: 25,
    textAlign: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    justifyContent: 'flex-start',
    paddingTop: 8,
  },
  title: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.extraBold,
    fontSize: 48,
    fontWeight: '800',
    lineHeight: 68,
    marginBottom: 9,
  },
  subtitle: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 24,
    fontWeight: '500',
  },
  smiley: {
    alignSelf: 'center',
    width: 105,
    height: 80,
    marginBottom: -36,
    zIndex: 2,
  },
  card: {
    overflow: 'hidden',
    backgroundColor: colors.background.elevated,
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 48,
    paddingBottom: 22,
    alignItems: 'center',
  },
  cardBg: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: '100%',
    height: '100%',
  },
  question: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 28,
    fontWeight: '500',
    lineHeight: 36,
    textAlign: 'center',
    marginBottom: 24,
    marginTop: 20,
  },
  answerPill: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 56,
    paddingHorizontal: 18,
    borderRadius: 26,
    borderWidth: 1.5,
    borderColor: colors.overlay.white55,
    backgroundColor: colors.overlay.white06,
  },
  check: {
    width: 18,
    height: 18,
  },
  answerLabel: {
    flex: 1,
    minWidth: 0,
    color: colors.accent[500],
    fontFamily: fontFamilies.medium,
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 22,
  },
});
