import { EventChallengeQuizCompletedBody } from './EventChallengeQuizCompletedBody';
import { useTranslation } from '@/src/i18n';
import { CloseButton, colors } from '@/src/ui';
import { ScrollView, StyleSheet, View } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

type Props = {
  quizNumber: number;
  question: string;
  isOpen: boolean;
  isCorrect: boolean;
  hasCorrectAnswer: boolean;
  selectedLabel: string;
  answerOptions: string[];
  selectedIndex: number | null;
  correctIndex: number | null;
  pointsEarned: number;
  onClose: () => void;
  onOpenRanking: () => void;
};

export function EventChallengeQuizCompletedView({
  quizNumber,
  question,
  isOpen,
  isCorrect,
  hasCorrectAnswer,
  selectedLabel,
  answerOptions,
  selectedIndex,
  correctIndex,
  pointsEarned,
  onClose,
  onOpenRanking,
}: Props) {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const celebrate = isCorrect || isOpen || !hasCorrectAnswer;

  return (
    <View style={[styles.root, celebrate ? styles.rootCorrect : styles.rootWrong]}>
      {celebrate && (
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <ConfettiCannon
            count={120}
            origin={{ x: 0, y: 0 }}
            fadeOut
            fallSpeed={2800}
            explosionSpeed={400}
          />
        </View>
      )}
      <SafeAreaView edges={['top']} style={styles.closeBar} pointerEvents="box-none">
        <CloseButton
          onPress={onClose}
          style={styles.closeCircle}
          iconStyle={styles.closeIcon}
          accessibilityLabel={t('common.close')}
          hitSlop={12}
        />
      </SafeAreaView>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        bounces
      >
        <EventChallengeQuizCompletedBody
          quizNumber={quizNumber}
          question={question}
          isOpen={isOpen}
          isCorrect={isCorrect}
          hasCorrectAnswer={hasCorrectAnswer}
          selectedLabel={selectedLabel}
          answerOptions={answerOptions}
          selectedIndex={selectedIndex}
          correctIndex={correctIndex}
          pointsEarned={pointsEarned}
          onOpenRanking={onOpenRanking}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, position: 'relative' },
  rootCorrect: { backgroundColor: colors.brand[600] },
  rootWrong: { backgroundColor: colors.brand[400] },
  closeBar: {
    zIndex: 2,
  },
  closeCircle: {
    marginLeft: 20,
    marginTop: 6,
  },
  closeIcon: {},
  scroll: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
