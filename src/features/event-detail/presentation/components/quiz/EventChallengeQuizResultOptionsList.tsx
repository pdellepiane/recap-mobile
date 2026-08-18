import { EventChallengeQuizResultFeedbackRow } from './EventChallengeQuizResultFeedbackRow';
import { images } from '@/src/assets/images';
import { colors } from '@/src/ui';
import { FontAwesome5 } from '@expo/vector-icons';
import { Image, StyleSheet, View } from 'react-native';

export type QuizResultOptionStatus = 'correct' | 'wrong' | 'neutral';

type Props = {
  answerOptions: string[];
  selectedIndex: number | null;
  /** When set, that option is the host-marked correct answer. */
  correctIndex: number | null;
};

function statusForOption(
  index: number,
  selectedIndex: number | null,
  correctIndex: number | null,
): QuizResultOptionStatus {
  const isCorrectOption = correctIndex != null && index === correctIndex;
  const isSelected = selectedIndex != null && index === selectedIndex;
  if (isCorrectOption) {
    return 'correct';
  }
  if (isSelected) {
    /** No host-marked key: treat the guest pick as a success mark. */
    return correctIndex == null ? 'correct' : 'wrong';
  }
  return 'neutral';
}

function OptionStatusIcon({ status }: { status: QuizResultOptionStatus }) {
  if (status === 'correct') {
    return (
      <Image
        source={images.common.check}
        style={styles.correctCheckIcon}
        resizeMode="contain"
        accessibilityElementsHidden
      />
    );
  }
  if (status === 'wrong') {
    return <FontAwesome5 name="times" size={20} color={colors.states.error} solid />;
  }
  return <View style={styles.neutralIconSpacer} />;
}

/** Full MC option list with correct / wrong / neutral markers for the result screen. */
export function EventChallengeQuizResultOptionsList({
  answerOptions,
  selectedIndex,
  correctIndex,
}: Props) {
  return (
    <View style={styles.list}>
      {answerOptions.map((label, index) => {
        const status = statusForOption(index, selectedIndex, correctIndex);
        return (
          <View key={`${index}-${label}`} style={styles.rowWrap}>
            <EventChallengeQuizResultFeedbackRow
              leading={<OptionStatusIcon status={status} />}
              label={label}
              muted={status === 'neutral'}
            />
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    alignSelf: 'stretch',
    gap: 12,
  },
  rowWrap: {
    alignSelf: 'stretch',
  },
  correctCheckIcon: {
    width: 18,
    height: 18,
    tintColor: colors.states.active,
  },
  neutralIconSpacer: {
    width: 20,
    height: 20,
  },
});
