import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  kicker: string;
  question: string;
  tone: 'quiz' | 'photo';
};

export function FinishedChallengePromptCard({ kicker, question, tone }: Props) {
  const isQuiz = tone === 'quiz';
  const accent = isQuiz ? colors.brand[300] : colors.states.active;

  return (
    <View style={styles.card}>
      <Image
        source={images.eventDetail.finished.union}
        style={styles.decor}
        resizeMode="stretch"
        accessibilityElementsHidden
      />
      <View style={styles.kickerRow}>
        <Image
          source={isQuiz ? images.eventDetail.finished.question : images.eventDetail.finished.photo}
          style={styles.kickerIcon}
          resizeMode="contain"
          accessibilityElementsHidden
        />
        <Text style={[styles.kicker, { color: accent }]}>{kicker}</Text>
      </View>
      <Text style={styles.question}>{question}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    backgroundColor: colors.background.elevated,
    paddingHorizontal: 22,
    paddingTop: 28,
    marginTop: 24,
    paddingBottom: 26,
    overflow: 'hidden',
    alignItems: 'center',
  },
  decor: {
    position: 'absolute',
    top: 0,
    width: '120%',
    height: '160%',
  },
  kickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14,
  },
  kickerIcon: {
    width: 18,
    height: 18,
  },
  kicker: {
    fontFamily: fontFamilies.semiBold,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  question: {
    color: colors.neutral.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 28,
    lineHeight: 36,
    fontWeight: '500',
    textAlign: 'center',
  },
});
