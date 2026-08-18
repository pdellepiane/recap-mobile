import { EventChallengeQuizResultFeedbackRow } from './EventChallengeQuizResultFeedbackRow';
import { EventChallengeQuizResultOptionsList } from './EventChallengeQuizResultOptionsList';
import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { fontFamilies } from '@/src/ui/typography';
import { Image, StyleSheet, Text, View } from 'react-native';

type Props = {
  question: string;
  isOpen: boolean;
  /** Free-text answer when `isOpen`. */
  selectedLabel: string;
  answerOptions: string[];
  selectedIndex: number | null;
  correctIndex: number | null;
};

/**
 * Result card: open answers show the submitted text; MC shows every option marked correct/wrong.
 */
export function EventChallengeQuizResultCorrectCard({
  question,
  isOpen,
  selectedLabel,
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
      {isOpen || answerOptions.length === 0 ? (
        <EventChallengeQuizResultFeedbackRow
          leading={
            <Image
              source={images.common.check}
              style={styles.correctCheckIcon}
              resizeMode="contain"
              accessibilityElementsHidden
            />
          }
          label={selectedLabel}
        />
      ) : (
        <EventChallengeQuizResultOptionsList
          answerOptions={answerOptions}
          selectedIndex={selectedIndex}
          correctIndex={correctIndex}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  resultCard: {
    width: '100%',
    borderRadius: 22,
    backgroundColor: colors.background.elevated,
    paddingHorizontal: 18,
    paddingTop: 40,
    paddingBottom: 50,
    marginBottom: 18,
    overflow: 'hidden',
  },
  cardBgImage: {
    position: 'absolute',
    width: '100%',
    height: '250%',
    left: '-25%',
    top: '20%',
  },
  resultQuestion: {
    color: colors.neutral.primary,
    fontSize: 28,
    fontFamily: fontFamilies.medium,
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 30,
  },
  correctCheckIcon: {
    width: 18,
    height: 18,
    tintColor: colors.states.active,
  },
});
