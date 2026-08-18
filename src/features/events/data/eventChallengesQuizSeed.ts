import { isOpenChallengeApiType, mapChallengeApiTypeToKind } from './eventChallengesMap';
import type { EventChallengeApiItem } from '@/src/core/api/types';
import type { EventChallengeQuiz } from '@/src/features/event-detail/data/eventChallengeQuiz';
import { EventChallengeKind } from '@/src/features/event-detail/data/eventChallenges';
import { i18n } from '@/src/i18n';

const apiQuizOverrides = new Map<string, EventChallengeQuiz>();

export function clearEventChallengeQuizApiSeeds(): void {
  apiQuizOverrides.clear();
}

export function getApiQuizOverride(challengeId: string): EventChallengeQuiz | undefined {
  return apiQuizOverrides.get(challengeId);
}

type ParsedOptions = {
  labels: string[];
  optionIds: number[];
  correctIndex: number | null;
};

function parseOptionId(value: unknown, fallbackIndex: number): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string' && value.trim().length > 0) {
    const n = Number(value);
    if (Number.isFinite(n)) {
      return n;
    }
  }
  return fallbackIndex + 1;
}

function labelsFromOptionsArray(v: unknown[]): ParsedOptions | null {
  if (v.length === 0) {
    return null;
  }
  if (typeof v[0] === 'string') {
    return {
      labels: v.map((x) => String(x)),
      optionIds: v.map((_, i) => i + 1),
      correctIndex: null,
    };
  }
  const labels: string[] = [];
  const optionIds: number[] = [];
  let correctIndex: number | null = null;
  v.forEach((opt: unknown, i: number) => {
    if (opt && typeof opt === 'object') {
      const o = opt as {
        id?: number | string;
        text?: string;
        label?: string;
        option?: string;
        is_correct?: boolean;
      };
      labels.push(String(o.text ?? o.label ?? o.option ?? ''));
      optionIds.push(parseOptionId(o.id, i));
      if (o.is_correct === true) {
        correctIndex = i;
      }
    } else {
      labels.push(String(opt));
      optionIds.push(i + 1);
    }
  });
  return { labels, optionIds, correctIndex };
}

/** API may send `options` as JSON string or as a parsed array (Laravel / mobile clients). */
function parseChallengeOptionsJson(
  raw: string | null | undefined | unknown[],
): ParsedOptions | null {
  if (Array.isArray(raw)) {
    return labelsFromOptionsArray(raw);
  }
  const trimmed = raw?.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const v = JSON.parse(trimmed) as unknown;
    if (!Array.isArray(v) || v.length === 0) {
      return null;
    }
    return labelsFromOptionsArray(v);
  } catch {
    return null;
  }
}

function buildQuizFromApiItem(item: EventChallengeApiItem): EventChallengeQuiz | null {
  if (mapChallengeApiTypeToKind(item.type) !== EventChallengeKind.Quiz) {
    return null;
  }
  const position = typeof item.position === 'number' && item.position > 0 ? item.position : 1;
  const question =
    item.question?.trim() || item.title?.trim() || i18n.t('quiz.fallbackQuestionTitle');
  const points = typeof item.points === 'number' ? item.points : 10;
  const priorTextAnswer = item.current_guest_answer?.text_answer?.trim() || undefined;

  if (isOpenChallengeApiType(item.type)) {
    return {
      challengeId: String(item.id),
      number: position,
      question,
      options: [],
      optionIds: [],
      correctIndex: null,
      points,
      isOpen: true,
      ...(priorTextAnswer ? { priorTextAnswer } : {}),
    };
  }

  const parsed = parseChallengeOptionsJson(item.options);
  const labels =
    parsed && parsed.labels.length > 0
      ? parsed.labels
      : [1, 2, 3, 4].map((n) => i18n.t('quiz.fallbackOption', { n }));
  const optionIds =
    parsed && parsed.optionIds.length === labels.length
      ? parsed.optionIds
      : labels.map((_, i) => i + 1);
  return {
    challengeId: String(item.id),
    number: position,
    question,
    options: labels,
    optionIds,
    correctIndex: parsed?.correctIndex ?? null,
    points,
    isOpen: false,
  };
}

/**
 * Replaces API-sourced quiz payloads used by {@link getEventChallengeQuiz} for the current event load.
 */
export function seedEventChallengeQuizzesFromApi(items: EventChallengeApiItem[]): void {
  clearEventChallengeQuizApiSeeds();
  for (const item of items) {
    if (item.is_active === false) {
      continue;
    }
    const quiz = buildQuizFromApiItem(item);
    if (quiz) {
      apiQuizOverrides.set(quiz.challengeId, quiz);
    }
  }
}
