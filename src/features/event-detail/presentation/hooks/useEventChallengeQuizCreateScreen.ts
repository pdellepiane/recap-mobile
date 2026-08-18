import { getEventChallengeQuiz } from '@/src/features/event-detail/data/eventChallengeQuiz';
import { EventChallengePostBody } from '@/src/core/api/types';
import { eventRepository } from '@/src/core/di/container';
import { useAbortController } from '@/src/core/hooks/useAbortController';
import { isAbortError } from '@/src/core/http/isAbortError';
import { quizDraftQuestionFromRemoteChallenge } from '@/src/features/event-detail/data/eventChallengeQuizEdit';
import {
  EventChallengeKind,
  getEventChallenges,
  type EventChallenge,
} from '@/src/features/event-detail/data/eventChallenges';
import { subscribeEventChallengesListRefresh } from '@/src/features/event-detail/data/eventChallengesListRefresh';
import {
  firstRouteParam,
  resolveEditRemoteChallengeId,
} from '@/src/features/event-detail/presentation/utils/quizCreateRouteParams';
import { getCachedEventChallengeApiItem } from '@/src/features/events/data/eventChallengeApiItemCache';
import {
  normalizeChallengePromptText,
  usedChallengePromptKeySet,
} from '@/src/features/events/data/eventChallengesMap';
import { useTranslation } from '@/src/i18n';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import { showShortUserMessage, showSuccessToastAfterNavigation } from '@/src/ui';
import { useFocusEffect } from '@react-navigation/native';
import { useGlobalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Keyboard } from 'react-native';

type Params = {
  eventId: string;
  editRemoteChallengeId?: string;
};

type QuizEditMeta = {
  remoteChallengeId: string;
  position: number;
  points: number;
  isActive: boolean;
};

const OPTION_SLOTS = 4;

/** Single answer option (host fills text in editor; `id` is stable per slot). */
export type QuizCreateQuestionOption = {
  id: string;
  text: string;
};

/**
 * One quiz question kept in memory until the flow ends (then sent with options + correct id).
 */
export type QuizCreateAddedQuestion = {
  id: string;
  text: string;
  answerOptions: QuizCreateQuestionOption[];
  correctOptionId: string | null;
  /**
   * When true, guests answer with free text (no multiple-choice options).
   * Default false — host fills 2–4 options instead.
   */
  allowFreeText: boolean;
  consumedSuggestion?: QuizCreateQuestionSuggestion;
  /** Set when the question already exists on the API (listed from GET /challenges). */
  remoteChallengeId?: string;
};

/** Challenge row loaded from GET /challenges or local id `edit-{remoteId}`. */
export function isPublishedQuizQuestion(q: QuizCreateAddedQuestion): boolean {
  return Boolean(q.remoteChallengeId) || q.id.startsWith('edit-');
}

/** Display position for added-question cards (`Reto {{n}}:`). */
export function resolveQuizCreateQuestionPosition(
  question: QuizCreateAddedQuestion,
  listedQuestions: QuizCreateAddedQuestion[],
): number {
  if (question.remoteChallengeId) {
    const quiz = getEventChallengeQuiz(question.remoteChallengeId);
    if (quiz?.number) {
      return quiz.number;
    }
  }

  const index = listedQuestions.findIndex((q) => q.id === question.id);
  if (index < 0) {
    return 1;
  }

  const remoteCount = listedQuestions.filter(isPublishedQuizQuestion).length;
  const localCount = listedQuestions.length - remoteCount;
  if (index < localCount) {
    return remoteCount + index + 1;
  }

  return index + 1;
}

function remoteQuizQuestionsFromEventChallenges(
  challenges: EventChallenge[],
): QuizCreateAddedQuestion[] {
  return challenges
    .filter((c) => c.kind === EventChallengeKind.Quiz)
    .sort((a, b) => b.position - a.position)
    .map((c) => quizDraftQuestionFromRemoteChallenge(c.id))
    .filter((q): q is QuizCreateAddedQuestion => q != null);
}

export type QuizCreateQuestionSuggestion = {
  id: string;
  question: string;
  options: { id: string; option: string; position: number }[];
};

function newQuestionId(): string {
  return `q-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function emptyOptionsForQuestion(questionId: string): QuizCreateQuestionOption[] {
  return Array.from({ length: OPTION_SLOTS }, (_, i) => ({
    id: `${questionId}-opt-${i}`,
    text: '',
  }));
}

/** Non-empty answer slots (for host UI summaries). */
export function countFilledAnswerOptions(q: QuizCreateAddedQuestion): number {
  return q.answerOptions.filter((o) => o.text.trim().length > 0).length;
}

export function normalizeQuizAnswerOptionText(text: string): string {
  return text.trim().toLocaleLowerCase();
}

export function isDuplicateQuizAnswerOptionText(
  text: string,
  otherOptionTexts: string[],
): boolean {
  const normalized = normalizeQuizAnswerOptionText(text);
  if (!normalized) {
    return false;
  }
  return otherOptionTexts.some(
    (other) => normalizeQuizAnswerOptionText(other) === normalized,
  );
}

function quizAnswerOptionsAreUnique(options: QuizCreateQuestionOption[]): boolean {
  const filled = options
    .map((option) => normalizeQuizAnswerOptionText(option.text))
    .filter((text) => text.length > 0);
  return new Set(filled).size === filled.length;
}

/** Non-empty title, and either free-text mode or at least two unique answer options. */
export function questionHasValidAnswers(q: QuizCreateAddedQuestion): boolean {
  if (q.text.trim().length === 0) {
    return false;
  }
  if (q.allowFreeText) {
    return true;
  }
  return countFilledAnswerOptions(q) >= 2 && quizAnswerOptionsAreUnique(q.answerOptions);
}

function buildAnswerOptionsForQuestion(
  questionId: string,
  suggestionOptions?: QuizCreateQuestionSuggestion['options'],
): QuizCreateQuestionOption[] {
  const slots = emptyOptionsForQuestion(questionId);
  if (!suggestionOptions?.length) {
    return slots;
  }

  const sorted = [...suggestionOptions].sort((a, b) => a.position - b.position);
  return slots.map((slot, index) => {
    const fromSuggestion = sorted[index];
    const text = fromSuggestion?.option.trim() ?? '';
    return text ? { ...slot, text } : slot;
  });
}

function buildQuestion(
  text: string,
  consumedSuggestion?: QuizCreateQuestionSuggestion,
): QuizCreateAddedQuestion {
  const id = newQuestionId();
  return {
    id,
    text,
    answerOptions: buildAnswerOptionsForQuestion(id, consumedSuggestion?.options),
    correctOptionId: null,
    allowFreeText: false,
    ...(consumedSuggestion ? { consumedSuggestion } : {}),
  };
}

export function buildQuizChallengeBody(
  q: QuizCreateAddedQuestion,
  position: number,
  overrides?: { points?: number; is_active?: boolean },
): EventChallengePostBody | null {
  if (!questionHasValidAnswers(q)) {
    return null;
  }

  const base: EventChallengePostBody = {
    type: q.allowFreeText ? 'open' : 'question',
    title: q.text.trim(),
    question: q.text.trim(),
    points: overrides?.points ?? 10,
    position,
    is_active: overrides?.is_active ?? true,
  };

  if (q.allowFreeText) {
    /** API `open`: only type/title/question (+ optional points/position/is_active). */
    return base;
  }

  const sourceOptions = q.answerOptions
    .map((opt, index) => ({
      id: opt.id,
      option: opt.text.trim(),
      /** API: each option `position` must be ≥ 1 (1-based order). */
      position: index + 1,
      points: 0,
    }))
    .filter((opt) => opt.option.length > 0)
    .slice(0, 4);
  if (sourceOptions.length < 2) {
    return null;
  }
  const correctIndex = q.correctOptionId
    ? sourceOptions.findIndex((opt) => opt.id === q.correctOptionId)
    : -1;
  const body: EventChallengePostBody = {
    ...base,
    options: sourceOptions.map(({ option, position: optionPosition, points }) => ({
      option,
      position: optionPosition,
      points,
    })),
  };
  if (correctIndex >= 0) {
    body.correct_option_index = correctIndex;
  }
  return body;
}

export function useEventChallengeQuizCreateScreen({ eventId, editRemoteChallengeId }: Params) {
  const { t } = useTranslation();
  const { goBack } = useCoordinator();
  const { beginRequest, endRequest, abortAll } = useAbortController();
  const routeParams = useGlobalSearchParams<{
    challengeId?: string | string[];
    questionId?: string | string[];
  }>();
  const resolvedEditRemoteChallengeId = useMemo(
    () =>
      resolveEditRemoteChallengeId({
        challengeId: editRemoteChallengeId ?? firstRouteParam(routeParams.challengeId),
        questionId: firstRouteParam(routeParams.questionId),
      }),
    [editRemoteChallengeId, routeParams.challengeId, routeParams.questionId],
  );
  const isEditMode = Boolean(resolvedEditRemoteChallengeId);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [addedQuestions, setAddedQuestions] = useState<QuizCreateAddedQuestion[]>([]);
  const [remoteQuizQuestions, setRemoteQuizQuestions] = useState<QuizCreateAddedQuestion[]>([]);
  const [availableSuggestions, setAvailableSuggestions] = useState<QuizCreateQuestionSuggestion[]>(
    [],
  );
  const [editMeta, setEditMeta] = useState<QuizEditMeta | null>(null);
  const [editHydrating, setEditHydrating] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addedQuestionsRef = useRef(addedQuestions);
  addedQuestionsRef.current = addedQuestions;

  const pendingLocalQuestions = useMemo(
    () => addedQuestions.filter((q) => !isPublishedQuizQuestion(q)),
    [addedQuestions],
  );

  const listedQuestions = useMemo(() => {
    if (isEditMode) {
      return addedQuestions;
    }
    const remoteKeys = new Set(
      remoteQuizQuestions.map((q) => normalizeChallengePromptText(q.text)),
    );
    const localDrafts = pendingLocalQuestions.filter(
      (q) => !remoteKeys.has(normalizeChallengePromptText(q.text)),
    );
    return [...localDrafts, ...remoteQuizQuestions];
  }, [addedQuestions, isEditMode, pendingLocalQuestions, remoteQuizQuestions]);

  const syncRemoteQuizQuestions = useCallback((challenges: EventChallenge[]) => {
    setRemoteQuizQuestions(remoteQuizQuestionsFromEventChallenges(challenges));
  }, []);

  useEffect(() => {
    const remoteId = resolvedEditRemoteChallengeId;
    if (!eventId || !remoteId) {
      setEditHydrating(false);
      return;
    }
    let cancelled = false;
    setEditHydrating(true);
    void (async () => {
      let item = getCachedEventChallengeApiItem(remoteId);
      if (!item) {
        await eventRepository.fetchEventChallenges(eventId);
        item = getCachedEventChallengeApiItem(remoteId);
      }
      if (cancelled) {
        return;
      }
      const draftQuestion = quizDraftQuestionFromRemoteChallenge(remoteId);
      if (!item || !draftQuestion) {
        setEditHydrating(false);
        showShortUserMessage(t('eventDetail.createQuizUpdateLoadError'));
        goBack();
        return;
      }
      setAddedQuestions([draftQuestion]);
      setEditMeta({
        remoteChallengeId: remoteId,
        position: typeof item.position === 'number' && item.position > 0 ? item.position : 1,
        points: typeof item.points === 'number' ? item.points : 10,
        isActive: item.is_active !== false,
      });
      setEditHydrating(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [resolvedEditRemoteChallengeId, eventId, goBack, t]);

  useFocusEffect(
    useCallback(() => {
      if (!eventId || isEditMode) {
        return undefined;
      }
      const controller = beginRequest();
      void (async () => {
        try {
          const [remote, existing] = await Promise.all([
            eventRepository.fetchEventChallengeQuestionSuggestions({
              signal: controller.signal,
            }),
            eventRepository.fetchEventChallenges(eventId, { signal: controller.signal }),
          ]);
          if (controller.signal.aborted) {
            return;
          }
          syncRemoteQuizQuestions(existing);
          const used = usedChallengePromptKeySet(existing);
          for (const row of addedQuestionsRef.current) {
            const k = normalizeChallengePromptText(row.text);
            if (k.length > 0) {
              used.add(k);
            }
          }
          const next = remote.filter((s) => !used.has(normalizeChallengePromptText(s.question)));
          setAvailableSuggestions(next);
        } catch (e) {
          if (!isAbortError(e)) {
            setAvailableSuggestions([]);
          }
        } finally {
          endRequest(controller);
        }
      })();
      return () => {
        abortAll();
      };
    }, [abortAll, beginRequest, endRequest, eventId, isEditMode, syncRemoteQuizQuestions]),
  );

  useEffect(() => {
    if (!eventId || isEditMode) {
      return undefined;
    }
    return subscribeEventChallengesListRefresh(eventId, () => {
      syncRemoteQuizQuestions(getEventChallenges(eventId));
    });
  }, [eventId, isEditMode, syncRemoteQuizQuestions]);

  const openComposer = useCallback(() => {
    setComposerOpen(true);
    setDraft('');
  }, []);

  const resetComposerIdle = useCallback(() => {
    setComposerOpen(false);
    setDraft('');
    Keyboard.dismiss();
  }, []);

  const commitDraftQuestion = useCallback((): string | null => {
    const text = draft.trim();
    if (!text) {
      return null;
    }
    const question = buildQuestion(text);
    setAddedQuestions((prev) => [question, ...prev]);
    resetComposerIdle();
    return question.id;
  }, [draft, resetComposerIdle]);

  const addQuestionFromSuggestion = useCallback(
    (suggestion: QuizCreateQuestionSuggestion) => {
      const trimmed = suggestion.question.trim();
      if (!trimmed) {
        return;
      }
      setAddedQuestions((prev) => [buildQuestion(trimmed, suggestion), ...prev]);
      setAvailableSuggestions((prev) => prev.filter((item) => item.id !== suggestion.id));
      resetComposerIdle();
    },
    [resetComposerIdle],
  );

  /** Drop a draft question only. Call {@link restoreConsumedQuestionSuggestion} when discarding a row that came from suggestions. */
  const deleteQuestion = useCallback((questionId: string) => {
    setAddedQuestions((prev) => prev.filter((q) => q.id !== questionId));
  }, []);

  const restoreConsumedQuestionSuggestion = useCallback(
    (suggestion: QuizCreateQuestionSuggestion) => {
      setAvailableSuggestions((prev) =>
        prev.some((item) => item.id === suggestion.id) ? prev : [suggestion, ...prev],
      );
    },
    [],
  );

  const setAnswerOptionText = useCallback((questionId: string, optionId: string, text: string) => {
    setAddedQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) {
          return q;
        }
        return {
          ...q,
          answerOptions: q.answerOptions.map((o) => (o.id === optionId ? { ...o, text } : o)),
        };
      }),
    );
  }, []);

  /** Latest switch turned ON wins: only one `correctOptionId` at a time. */
  const setCorrectOptionId = useCallback((questionId: string, optionId: string | null) => {
    setAddedQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, correctOptionId: optionId } : q)),
    );
  }, []);

  const setQuestionText = useCallback((questionId: string, text: string) => {
    setAddedQuestions((prev) =>
      prev.map((q) => (q.id === questionId ? { ...q, text } : q)),
    );
  }, []);

  const setAllowFreeText = useCallback((questionId: string, allowFreeText: boolean) => {
    setAddedQuestions((prev) =>
      prev.map((q) => {
        if (q.id !== questionId) {
          return q;
        }
        return {
          ...q,
          allowFreeText,
          ...(allowFreeText ? { correctOptionId: null } : {}),
        };
      }),
    );
  }, []);

  const canContinue = isEditMode
    ? addedQuestions.length === 1 && questionHasValidAnswers(addedQuestions[0]!)
    : pendingLocalQuestions.length > 0 &&
      pendingLocalQuestions.every((question) => questionHasValidAnswers(question));

  const quizCreatePayload = useMemo(
    () => ({ eventId, questions: addedQuestions }),
    [eventId, addedQuestions],
  );

  const submit = useCallback(async () => {
    if (!eventId || !canContinue || editHydrating || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      if (isEditMode && editMeta) {
        const q = addedQuestions[0];
        if (!q) {
          return;
        }
        const body = buildQuizChallengeBody(q, editMeta.position, {
          points: editMeta.points,
          is_active: editMeta.isActive,
        });
        if (!body) {
          showShortUserMessage(t('eventDetail.createQuizCreateInvalid'));
          return;
        }
        const ok = await eventRepository.updateEventChallenge(
          eventId,
          editMeta.remoteChallengeId,
          body,
        );
        if (!ok) {
          showShortUserMessage(t('eventDetail.createQuizUpdateError'));
          return;
        }
        goBack();
        showSuccessToastAfterNavigation(t('eventDetail.createQuizUpdateSuccess'));
        return;
      }
      const payloads = pendingLocalQuestions
        .map((q, index) => buildQuizChallengeBody(q, remoteQuizQuestions.length + index + 1))
        .filter((item): item is EventChallengePostBody => item != null);
      if (payloads.length === 0) {
        showShortUserMessage(t('eventDetail.createQuizCreateInvalid'));
        return;
      }
      const ok = await eventRepository.createEventChallengesSequential(eventId, payloads);
      if (!ok) {
        showShortUserMessage(t('eventDetail.createQuizCreateError'));
        return;
      }
      goBack();
      showSuccessToastAfterNavigation(t('eventDetail.createQuizCreateSuccess'));
      void eventRepository.fetchEventChallenges(eventId).then((refreshed) => {
        setAddedQuestions((prev) => prev.filter((q) => isPublishedQuizQuestion(q)));
        syncRemoteQuizQuestions(refreshed);
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    addedQuestions,
    pendingLocalQuestions,
    remoteQuizQuestions.length,
    canContinue,
    editHydrating,
    editMeta,
    eventId,
    goBack,
    isEditMode,
    isSubmitting,
    syncRemoteQuizQuestions,
    t,
  ]);

  return {
    eventId,
    isEditMode,
    editHydrating,
    isSubmitting,
    composerOpen,
    draft,
    setDraft,
    addedQuestions,
    listedQuestions,
    pendingLocalQuestions,
    remoteQuizQuestions,
    availableSuggestions,
    openComposer,
    resetComposerIdle,
    commitDraftQuestion,
    addQuestionFromSuggestion,
    deleteQuestion,
    restoreConsumedQuestionSuggestion,
    setAnswerOptionText,
    setCorrectOptionId,
    setQuestionText,
    setAllowFreeText,
    quizCreatePayload,
    canContinue,
    submit,
    goBack,
  };
}

export type QuizCreateDraftContextValue = ReturnType<typeof useEventChallengeQuizCreateScreen>;
