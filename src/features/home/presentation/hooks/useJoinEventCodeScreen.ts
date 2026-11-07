import { eventRepository } from '@/src/core/di/container';
import { useMountedRef } from '@/src/core/hooks/useMountedRef';
import {
  INVITATION_CODE_LENGTH,
  isValidInvitationCode,
  normalizeInvitationCode,
} from '@/src/features/home/data/invitationCode';
import {
  attemptJoinEventByInvitationCode,
  resolveJoinEventInvitationErrorMessage,
} from '@/src/features/home/presentation/utils/joinEventInvitationFeedback';
import { useCoordinator } from '@/src/navigation/useCoordinator';
import type { TFunction } from 'i18next';
import { useCallback, useEffect, useRef, useState } from 'react';

type Params = {
  t: TFunction;
  initialCode?: string;
};

export function useJoinEventCodeScreen({ t, initialCode }: Params) {
  const { goBack, goToEventDetail } = useCoordinator();
  const mountedRef = useMountedRef();
  const autoJoinAttemptedRef = useRef(false);
  const [chars, setChars] = useState<string[]>(Array(INVITATION_CODE_LENGTH).fill(''));
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAutoJoining, setIsAutoJoining] = useState(false);

  const code = chars.join('');

  const submitInvitationCode = useCallback(
    async (rawCode: string, options?: { fromDeepLink?: boolean }) => {
      const normalized = normalizeInvitationCode(rawCode);
      if (!isValidInvitationCode(normalized) || isSubmitting) {
        return;
      }

      if (options?.fromDeepLink) {
        setIsAutoJoining(true);
      }

      setIsSubmitting(true);
      setHasError(false);
      setErrorMessage('');

      try {
        if (options?.fromDeepLink) {
          const eventId = await attemptJoinEventByInvitationCode(normalized, t);
          if (!mountedRef.current) {
            return;
          }
          if (!eventId) {
            goBack();
            return;
          }
          goBack();
          goToEventDetail(eventId);
          return;
        }

        const eventId = await eventRepository.joinEventByInvitationCode(normalized);
        if (!mountedRef.current) {
          return;
        }
        if (!eventId) {
          setHasError(true);
          setErrorMessage(t('home.joinEventCodeInvalid'));
          return;
        }
        goBack();
        goToEventDetail(eventId);
      } catch (error) {
        if (!mountedRef.current) {
          return;
        }
        setHasError(true);
        setErrorMessage(resolveJoinEventInvitationErrorMessage(error, t));
      } finally {
        if (mountedRef.current) {
          setIsSubmitting(false);
          setIsAutoJoining(false);
        }
      }
    },
    [goBack, goToEventDetail, isSubmitting, mountedRef, t],
  );

  useEffect(() => {
    if (autoJoinAttemptedRef.current || !initialCode?.trim()) {
      return;
    }

    const normalized = normalizeInvitationCode(initialCode);
    if (!isValidInvitationCode(normalized)) {
      return;
    }

    autoJoinAttemptedRef.current = true;
    setChars(normalized.split(''));
    void submitInvitationCode(normalized, { fromDeepLink: true });
  }, [initialCode, submitInvitationCode]);

  const onCodeChange = useCallback(
    (value: string) => {
      if (isSubmitting) {
        return;
      }
      if (hasError) {
        setHasError(false);
        setErrorMessage('');
      }
      const normalized = normalizeInvitationCode(value);
      setChars(Array.from({ length: INVITATION_CODE_LENGTH }, (_, index) => normalized[index] ?? ''));
      if (isValidInvitationCode(normalized)) {
        void submitInvitationCode(normalized);
      }
    },
    [hasError, isSubmitting, submitInvitationCode],
  );

  const emptyIndex = chars.findIndex((char) => char === '');
  const activeIndex = emptyIndex === -1 ? INVITATION_CODE_LENGTH - 1 : emptyIndex;

  return {
    chars,
    code,
    hasError,
    activeIndex,
    errorMessage,
    isSubmitting,
    isAutoJoining,
    onCodeChange,
    goBack,
  };
}
