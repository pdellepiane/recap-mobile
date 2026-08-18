import { EventChallengeQuizResultOptionsList } from './EventChallengeQuizResultOptionsList';
import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  question: string;
  answerOptions: string[];
  selectedIndex: number | null;
  correctIndex: number | null;
};

/**
 * Wrong-answer result card: full option list with the guest pick marked wrong and the key marked correct.
 */
export function EventChallengeQuizResultWrongCard({
  question,
  answerOptions,
  selectedIndex,
  correctIndex,
}: Props) {
  return (
    <View style={styles.resultCard}>
      <Image
        source={images.eventDetail.challenges.cardDecorUnion}
        style={styles.cardBgImage}
        resizeMode="contain"
        accessibilityElementsHidden
      />
      <Text style={styles.resultQuestion}>{question}</Text>
      <EventChallengeQuizResultOptionsList
        answerOptions={answerOptions}
        selectedIndex={selectedIndex}
        correctIndex={correctIndex}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  resultCard: {
    width: '100%',
    borderRadius: 22,
    backgroundColor: colors.background.elevated,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 16,
    marginBottom: 18,
    overflow: 'hidden',
  },
  cardBgImage: {
    position: 'absolute',
    width: '90%',
    height: '90%',
    left: '-20%',
  },
  resultQuestion: {
    color: colors.neutral.primary,
    fontSize: 28,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 16,
  },
});
