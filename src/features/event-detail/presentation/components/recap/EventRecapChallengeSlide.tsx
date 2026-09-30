import type { RecapChallengeFrame } from '../../../data/eventRecap';
import { EventRecapChallengeOpenStory } from './EventRecapChallengeOpenStory';
import { EventRecapChallengePhotoStory } from './EventRecapChallengePhotoStory';
import { EventRecapChallengeQuizStory } from './EventRecapChallengeQuizStory';
import { EventRecapChallengeSummaryStory } from './EventRecapChallengeSummaryStory';

type Props = {
  frame: RecapChallengeFrame;
  index: number;
  capturing?: boolean;
  startDelayMs?: number;
};

function quizPercent(totalCorrect: number, totalWrong: number): number | null {
  const total = totalCorrect + totalWrong;
  if (total <= 0) {
    return null;
  }
  return Math.round((totalCorrect / total) * 100);
}

/** Hardest closed quiz is “El reto más difícil”. Every other quiz or poll is a summary. */
export function EventRecapChallengeSlide({
  frame,
  index,
  capturing = false,
  startDelayMs = 0,
}: Props) {
  const { challenge } = frame;
  if (challenge.variant === 'photo') {
    return <EventRecapChallengePhotoStory challenge={challenge} capturing={capturing} />;
  }
  if (challenge.variant === 'open') {
    return <EventRecapChallengeOpenStory challenge={challenge} />;
  }
  if (frame.layout !== 'hardest' || challenge.variant !== 'closedWithAnswer') {
    return <EventRecapChallengeSummaryStory challenge={challenge} startDelayMs={startDelayMs} />;
  }
  const correct = challenge.options.find((option) => option.id === challenge.correctOptionId);
  return (
    <EventRecapChallengeQuizStory
      question={challenge.question.trim() || challenge.title.trim()}
      correctLabel={correct?.label.trim() || null}
      percent={quizPercent(challenge.totalCorrect, challenge.totalWrong)}
      index={index}
      capturing={capturing}
      startDelayMs={startDelayMs}
    />
  );
}
