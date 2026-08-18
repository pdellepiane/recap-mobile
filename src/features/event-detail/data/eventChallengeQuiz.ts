import { getApiQuizOverride } from '@/src/features/events/data/eventChallengesQuizSeed';

export type EventChallengeQuiz = {
  challengeId: string;
  number: number;
  question: string;
  options: string[];
  /** Parallel to `options`; required to POST guest answers. */
  optionIds: number[];
  /** Index of the correct option (0-based), or `null` when the host did not mark one. */
  correctIndex: number | null;
  points: number;
  /** API `type: open` — guest submits free text via `text_answer`. */
  isOpen?: boolean;
  /** Prior guest text answer when reopening an `open` challenge. */
  priorTextAnswer?: string;
};

/**
 * Quiz payload from GET /api/events/:id/challenges (parsed via {@link seedEventChallengeQuizzesFromApi}).
 */
export function getEventChallengeQuiz(challengeId: string): EventChallengeQuiz | null {
  return getApiQuizOverride(challengeId) ?? null;
}
