import { EventChallengeCreateFooterView } from '../shared/EventChallengeCreateFooterView';
import { EventChallengeFlowScrollLayout } from '../shared/EventChallengeFlowScrollLayout';
import type { QuizCreateQuestionOption } from '../../hooks/useEventChallengeQuizCreateScreen';
import { EventChallengeQuizCreateAnswerEditModal } from './EventChallengeQuizCreateAnswerEditModal';
import { EventChallengeQuizCreateBodyView } from './EventChallengeQuizCreateBodyView';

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
  canFinish: boolean;
  finishButtonTitle: string;
  editingOption: QuizCreateQuestionOption | null;
  modalInitialCorrect: boolean;
  onAllowFreeTextChange: (value: boolean) => void;
  onAnswerPress: (option: QuizCreateQuestionOption) => void;
  onTrash?: () => void;
  onFinish: () => void;
  onCloseModal: () => void;
  onSaveAnswerEdit: (text: string, isCorrect: boolean) => void;
};

export function EventChallengeQuizCreateQuestionView({
  kicker,
  question,
  questionPlaceholder,
  questionAccessibilityLabel,
  onQuestionChange,
  allowFreeText,
  answerOptions,
  correctOptionId,
  slotLabels,
  canFinish,
  finishButtonTitle,
  editingOption,
  modalInitialCorrect,
  onAllowFreeTextChange,
  onAnswerPress,
  onTrash,
  onFinish,
  onCloseModal,
  onSaveAnswerEdit,
}: Props) {
  return (
    <>
      <EventChallengeFlowScrollLayout
        modalPresentation
        onTrash={onTrash}
        footer={
          <EventChallengeCreateFooterView
            canConfirm={canFinish}
            finishButtonTitle={finishButtonTitle}
            onConfirm={onFinish}
          />
        }
      >
        <EventChallengeQuizCreateBodyView
          kicker={kicker}
          question={question}
          questionPlaceholder={questionPlaceholder}
          questionAccessibilityLabel={questionAccessibilityLabel}
          onQuestionChange={onQuestionChange}
          allowFreeText={allowFreeText}
          answerOptions={answerOptions}
          correctOptionId={correctOptionId}
          slotLabels={slotLabels}
          onAllowFreeTextChange={onAllowFreeTextChange}
          onAnswerPress={onAnswerPress}
        />
      </EventChallengeFlowScrollLayout>

      {!allowFreeText && editingOption ? (
        <EventChallengeQuizCreateAnswerEditModal
          key={editingOption.id}
          visible
          initialText={editingOption.text}
          initialCorrect={modalInitialCorrect}
          otherOptionTexts={answerOptions
            .filter((option) => option.id !== editingOption.id)
            .map((option) => option.text)}
          onClose={onCloseModal}
          onSave={onSaveAnswerEdit}
        />
      ) : null}
    </>
  );
}
