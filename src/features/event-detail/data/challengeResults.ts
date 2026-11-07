import type {
  EventChallengeResultsAnswerApi,
  EventChallengeResultsData,
  EventChallengeResultsOptionApi,
} from '@/src/core/api/types';
import type {
  FinishedChallengeGuest,
  FinishedQuizOptionResult,
  FinishedQuizResult,
} from '@/src/features/event-detail/data/finishedChallengeResults';

const cache = new Map<string, FinishedQuizResult>();

function cacheKey(eventId: string, challengeId: string): string {
  return `${eventId}:${challengeId}`;
}

export function getCachedChallengeQuizResult(
  eventId: string,
  challengeId: string,
): FinishedQuizResult | null {
  return cache.get(cacheKey(eventId, challengeId)) ?? null;
}

export function setCachedChallengeQuizResult(
  eventId: string,
  challengeId: string,
  result: FinishedQuizResult,
): void {
  cache.set(cacheKey(eventId, challengeId), result);
}

function asCount(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return 0;
  }
  return Math.max(0, Math.floor(parsed));
}

function asPercent(value: unknown): number {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(parsed)) {
    return 0;
  }
  return Math.min(100, Math.max(0, Math.round(parsed)));
}

function guestFromAnswer(answer: EventChallengeResultsAnswerApi): FinishedChallengeGuest | null {
  const name = answer.respondent?.name?.trim() ?? '';
  if (!name) {
    return null;
  }
  const respondentId = answer.respondent?.id;
  return {
    id: respondentId != null ? String(respondentId) : String(answer.id),
    name,
    avatarUrl: null,
  };
}

function guestsForOption(
  optionId: number,
  answers: EventChallengeResultsAnswerApi[],
): FinishedChallengeGuest[] {
  const guests: FinishedChallengeGuest[] = [];
  answers.forEach((answer) => {
    if (String(answer.event_challenge_option_id ?? '') !== String(optionId)) {
      return;
    }
    const guest = guestFromAnswer(answer);
    if (guest) {
      guests.push(guest);
    }
  });
  return guests;
}

function optionFromApi(
  item: EventChallengeResultsOptionApi,
  answers: EventChallengeResultsAnswerApi[],
): FinishedQuizOptionResult | null {
  const label = item.option?.trim() ?? '';
  if (!label || item.id == null) {
    return null;
  }
  return {
    id: String(item.id),
    label,
    count: asCount(item.votes),
    percent: asPercent(item.percentage),
    isCorrect: item.is_correct === true,
    guests: guestsForOption(item.id, answers),
  };
}

/** Free-text challenges have no options; group submissions by the text itself. */
function optionsFromTextAnswers(
  answers: EventChallengeResultsAnswerApi[],
): FinishedQuizOptionResult[] {
  const groups = new Map<string, FinishedQuizOptionResult>();
  answers.forEach((answer) => {
    const label = answer.text_answer?.trim() ?? '';
    if (!label) {
      return;
    }
    const guest = guestFromAnswer(answer);
    const existing = groups.get(label);
    if (existing) {
      existing.count += 1;
      if (guest) {
        existing.guests.push(guest);
      }
      return;
    }
    groups.set(label, {
      id: `open-${groups.size}`,
      label,
      count: 1,
      percent: 0,
      isCorrect: false,
      guests: guest ? [guest] : [],
    });
  });
  const options = [...groups.values()];
  const total = options.reduce((sum, option) => sum + option.count, 0);
  if (total <= 0) {
    return options;
  }
  options.forEach((option) => {
    option.percent = asPercent((option.count / total) * 100);
  });
  return options;
}

/** Maps GET challenge results into the finished quiz summary, including every loaded answer. */
export function mapChallengeResults(
  challengeId: string,
  data: EventChallengeResultsData,
  answers: EventChallengeResultsAnswerApi[],
): FinishedQuizResult | null {
  const apiOptions = Array.isArray(data.options) ? data.options : [];
  const options = [...apiOptions]
    .sort((a, b) => asCount(a.position) - asCount(b.position))
    .flatMap((item) => {
      const option = optionFromApi(item, answers);
      return option ? [option] : [];
    });
  const resolved = options.length > 0 ? options : optionsFromTextAnswers(answers);
  if (resolved.length === 0) {
    return null;
  }
  const question = data.challenge?.question?.trim() || data.challenge?.title?.trim() || '';
  return {
    kind: 'quiz',
    id: data.challenge?.id != null ? String(data.challenge.id) : challengeId,
    question,
    totalAnswers: asCount(data.summary?.total_answers),
    options: resolved,
  };
}
