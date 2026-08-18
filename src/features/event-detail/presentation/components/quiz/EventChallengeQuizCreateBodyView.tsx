import type { QuizCreateQuestionOption } from '../../hooks/useEventChallengeQuizCreateScreen';
import { EventChallengeQuizCreateOptionsList } from './EventChallengeQuizCreateOptionsList';
import { EventChallengeQuizQuestionCardFrame } from './EventChallengeQuizQuestionCardFrame';
import { useTranslation } from '@/src/i18n';
import { Switch } from '@/src/ui';
import { StyleSheet, View } from 'react-native';

type Props = {
  kicker: string;
  question: string;
  questionPlaceholder?: string;
  questionAccessibilityLabel?: string;
  onQuestionChange?: (text: string) => void;
  allowFreeText: boolean;
  answerOptions: QuizCreateQuestionOption[];
  correctOptionId: string | null;
  slotLabels: string[];
  onAllowFreeTextChange: (value: boolean) => void;
  onAnswerPress: (option: QuizCreateQuestionOption) => void;
};

export function EventChallengeQuizCreateBodyView({
  kicker,
  question,
  questionPlaceholder,
  questionAccessibilityLabel,
  onQuestionChange,
  allowFreeText,
  answerOptions,
  correctOptionId,
  slotLabels,
  onAllowFreeTextChange,
  onAnswerPress,
}: Props) {
  const { t } = useTranslation();

  return (
    <View>
      <EventChallengeQuizQuestionCardFrame
        kicker={kicker}
        question={question}
        questionPlaceholder={questionPlaceholder}
        questionAccessibilityLabel={questionAccessibilityLabel}
        onQuestionChange={onQuestionChange}
      >
        <Switch
          label={t('eventDetail.createQuizAllowFreeTextLabel')}
          value={allowFreeText}
          onValueChange={onAllowFreeTextChange}
          rowStyle={styles.freeTextSwitchRow}
          accessibilityLabel={t('eventDetail.createQuizAllowFreeTextLabel')}
        />
        <EventChallengeQuizCreateOptionsList
          slotLabels={slotLabels}
          answerOptions={answerOptions}
          correctOptionId={correctOptionId}
          disabled={allowFreeText}
          onAnswerPress={onAnswerPress}
        />
      </EventChallengeQuizQuestionCardFrame>
    </View>
  );
}

const styles = StyleSheet.create({
  freeTextSwitchRow: {
    marginBottom: 16,
    justifyContent: 'space-between',
  },
});
