import { EventChallengeQuizOpenAnswerField } from './EventChallengeQuizOpenAnswerField';
import { EventChallengeQuizOptionsList } from './EventChallengeQuizOptionsList';
import { EventChallengeQuizQuestionCardFrame } from './EventChallengeQuizQuestionCardFrame';

type Props = {
  kicker: string;
  question: string;
  isOpen: boolean;
  answerOptions: string[];
  selectedIndex: number | null;
  textAnswer: string;
  textAnswerPlaceholder: string;
  textAnswerEditable: boolean;
  onToggleOption: (index: number) => void;
  onChangeTextAnswer: (text: string) => void;
};

export function EventChallengeQuizBodyView({
  kicker,
  question,
  isOpen,
  answerOptions,
  selectedIndex,
  textAnswer,
  textAnswerPlaceholder,
  textAnswerEditable,
  onToggleOption,
  onChangeTextAnswer,
}: Props) {
  return (
    <>
      <EventChallengeQuizQuestionCardFrame
        kicker={kicker}
        question={question}
        isOpenAnswer={isOpen}
      >
        {isOpen ? (
          <EventChallengeQuizOpenAnswerField
            value={textAnswer}
            placeholder={textAnswerPlaceholder}
            editable={textAnswerEditable}
            onChangeText={onChangeTextAnswer}
          />
        ) : (
          <EventChallengeQuizOptionsList
            answerOptions={answerOptions}
            selectedIndex={selectedIndex}
            onToggleOption={onToggleOption}
          />
        )}
      </EventChallengeQuizQuestionCardFrame>
    </>
  );
}
