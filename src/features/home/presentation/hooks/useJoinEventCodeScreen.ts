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
import { useCallback, useEffect, useRef, useState } from 'react';
import type { TFunction } from 'i18next';
import type { TextInput } from 'react-native';

type Params = {
  t: TFunction;
  initialCode?: string;
};

export function useJoinEventCodeScreen({ t, initialCode }: Params) {
  const { goBack, goToEventDetail } = useCoordinator();
  const mountedRef = useMountedRef();
  const autoJoinAttemptedRef = useRef(false);
  const [chars, setChars] = useState<string[]>(Array(INVITATION_CODE_LENGTH).fill(''));
  const [focusedIndex, setFocusedIndex] = useState(0);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAutoJoining, setIsAutoJoining] = useState(false);
  const inputRefs = useRef<(TextInput | null)[]>([]);

  const code = chars.join('');
  const isComplete = code.length === INVITATION_CODE_LENGTH;

  const focusInput = useCallback((index: number) => {
    setFocusedIndex(index);
    inputRefs.current[index]?.focus();
  }, []);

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

  useEffect(() => {
    if (initialCode?.trim()) {
      return;
    }
    focusInput(0);
  }, [focusInput, initialCode]);

  const updateChar = useCallback(
    (index: number, value: string) => {
      if (hasError) {
        setHasError(false);
        setErrorMessage('');
      }

      const normalized = normalizeInvitationCode(value);
      if (normalized.length > 1) {
        const nextChars = normalized.slice(0, INVITATION_CODE_LENGTH).split('');
        setChars((prev) => {
          const next = [...prev];
          nextChars.forEach((char, offset) => {
            if (index + offset < INVITATION_CODE_LENGTH) {
              next[index + offset] = char;
            }
          });
          return next;
        });
        const nextFocus = Math.min(index + nextChars.length, INVITATION_CODE_LENGTH - 1);
        focusInput(nextFocus);
        return;
      }

      setChars((prev) => {
        const next = [...prev];
        next[index] = normalized;
        return next;
      });

      if (normalized && index < INVITATION_CODE_LENGTH - 1) {
        focusInput(index + 1);
      }
    },
    [focusInput, hasError],
  );

  const handleKeyPress = useCallback(
    (index: number, key: string) => {
      if (key !== 'Backspace') {
        return;
      }
      if (chars[index]) {
        setChars((prev) => {
          const next = [...prev];
          next[index] = '';
          return next;
        });
        return;
      }
      if (index > 0) {
        focusInput(index - 1);
        setChars((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
      }
    },
    [chars, focusInput],
  );

  const onSubmit = useCallback(() => {
    void submitInvitationCode(code);
  }, [code, submitInvitationCode]);

  return {
    chars,
    inputRefs,
    hasError,
    isComplete,
    focusedIndex,
    errorMessage,
    isSubmitting,
    isAutoJoining,
    updateChar,
    handleKeyPress,
    focusInput,
    onSubmit,
  };
}
