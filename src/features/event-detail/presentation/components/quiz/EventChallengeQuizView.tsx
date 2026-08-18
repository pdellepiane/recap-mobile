import { EventChallengeFlowScrollLayout } from '../shared/EventChallengeFlowScrollLayout';
import { EventChallengeQuizBodyView } from './EventChallengeQuizBodyView';
import { EventChallengeQuizFooterView } from './EventChallengeQuizFooterView';

type Props = {
  kicker: string;
  question: string;
  isOpen: boolean;
  answerOptions: string[];
  selectedIndex: number | null;
  textAnswer: string;
  textAnswerPlaceholder: string;
  canFinish: boolean;
  isSubmitting: boolean;
  onToggleOption: (index: number) => void;
  onChangeTextAnswer: (text: string) => void;
  onFinish: () => void;
};

export function EventChallengeQuizView({
  kicker,
  question,
  isOpen,
  answerOptions,
  selectedIndex,
  textAnswer,
  textAnswerPlaceholder,
  canFinish,
  isSubmitting,
  onToggleOption,
  onChangeTextAnswer,
  onFinish,
}: Props) {
  return (
    <EventChallengeFlowScrollLayout
      footer={
        <EventChallengeQuizFooterView
          canConfirm={canFinish}
          loading={isSubmitting}
          onConfirm={onFinish}
        />
      }
    >
      <EventChallengeQuizBodyView
        kicker={kicker}
        question={question}
        isOpen={isOpen}
        answerOptions={answerOptions}
        selectedIndex={selectedIndex}
        textAnswer={textAnswer}
        textAnswerPlaceholder={textAnswerPlaceholder}
        textAnswerEditable={!isSubmitting}
        onToggleOption={onToggleOption}
        onChangeTextAnswer={onChangeTextAnswer}
      />
    </EventChallengeFlowScrollLayout>
  );
}
