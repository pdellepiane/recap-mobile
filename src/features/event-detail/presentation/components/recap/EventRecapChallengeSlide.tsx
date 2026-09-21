import { EventRecapChallengeOpenStory } from './EventRecapChallengeOpenStory';
import { EventRecapChallengePhotoStory } from './EventRecapChallengePhotoStory';
import { EventRecapChallengeQuizStory } from './EventRecapChallengeQuizStory';
import type { RecapChallenge } from '../../../data/eventRecap';

type Props = {
  challenge: RecapChallenge;
  index: number;
};

function quizPercent(totalCorrect: number, totalWrong: number): number | null {
  const total = totalCorrect + totalWrong;
  if (total <= 0) {
    return null;
  }
  return Math.round((totalCorrect / total) * 100);
}

/** Full-screen recap card for one challenge — quiz, photo, or open word cloud. */
export function EventRecapChallengeSlide({ challenge, index }: Props) {
  if (challenge.variant === 'photo') {
    return <EventRecapChallengePhotoStory challenge={challenge} />;
  }
  if (challenge.variant === 'open') {
    return <EventRecapChallengeOpenStory challenge={challenge} />;
  }
  if (challenge.variant === 'closedWithAnswer') {
    const correct = challenge.options.find((option) => option.id === challenge.correctOptionId);
    return (
      <EventRecapChallengeQuizStory
        question={challenge.question.trim() || challenge.title.trim()}
        correctLabel={correct?.label.trim() || null}
        percent={quizPercent(challenge.totalCorrect, challenge.totalWrong)}
        index={index}
      />
    );
  }
  return (
    <EventRecapChallengeQuizStory
      question={challenge.question.trim() || challenge.title.trim()}
      correctLabel={null}
      percent={null}
      index={index}
    />
  );
}
