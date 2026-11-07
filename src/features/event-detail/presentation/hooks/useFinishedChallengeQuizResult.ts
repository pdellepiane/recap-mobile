import { getCachedChallengeQuizResult } from '../../data/challengeResults';
import type { FinishedQuizResult } from '../../data/finishedChallengeResults';
import { eventRepository } from '@/src/core/di/container';
import { isAbortError } from '@/src/core/http/isAbortError';
import { useEffect, useState } from 'react';

type Params = {
  eventId: string;
  challengeId: string;
};

/** Loads one finished quiz from GET /challenges/:id/results, not the recap payload. */
export function useFinishedChallengeQuizResult({ eventId, challengeId }: Params) {
  const [result, setResult] = useState<FinishedQuizResult | null>(() =>
    getCachedChallengeQuizResult(eventId, challengeId),
  );
  const [loading, setLoading] = useState(
    () => getCachedChallengeQuizResult(eventId, challengeId) == null,
  );

  useEffect(() => {
    const cached = getCachedChallengeQuizResult(eventId, challengeId);
    setResult(cached);
    setLoading(cached == null);
    const controller = new AbortController();
    let cancelled = false;

    void (async () => {
      try {
        const next = await eventRepository.fetchChallengeResults(eventId, challengeId, {
          signal: controller.signal,
        });
        if (cancelled) {
          return;
        }
        setResult(next ?? getCachedChallengeQuizResult(eventId, challengeId));
      } catch (error) {
        if (!cancelled && !isAbortError(error)) {
          setResult(getCachedChallengeQuizResult(eventId, challengeId));
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [challengeId, eventId]);

  return { result, loading };
}
