import analytics from '@/src/core/analytics';
import {
  loginMessageForKey,
  messageForLoginFailure,
} from '@/src/features/auth/data/loginErrorMessage';
import { useAuth } from '@/src/features/auth/presentation/context/AuthContext';
import { useState, useCallback } from 'react';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const useLogin = () => {
  const { requestLoginCode } = useAuth();
  const [email, setEmail] = useState('');
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailChange = useCallback((text: string) => {
    setEmail(text);
    setHasError(false);
    setErrorMessage('');
    if (text && text.length === 1) {
      void analytics.trackEvent(analytics.events.auth_email_entered, {
        what: 'email_entry_started',
        why: 'user_authentication',
      });
    }
    if (text.length > 0) {
      void analytics.trackEvent(analytics.events.auth_email_changed, {
        what: 'email_updated',
        why: 'user_input',
      });
    }
  }, []);

  const handleContinue = useCallback(
    async (onRequestSent: (email: string) => void) => {
      const trimmedEmail = email.trim();

      if (!trimmedEmail) {
        setHasError(true);
        setErrorMessage(loginMessageForKey('auth.invalidEmail'));
        void analytics.trackEvent(analytics.events.auth_invalid_email, {
          what: 'empty_email',
          why: 'validation_failed',
        });
        return;
      }

      if (!EMAIL_REGEX.test(trimmedEmail)) {
        setHasError(true);
        setErrorMessage(loginMessageForKey('auth.invalidEmail'));
        void analytics.trackEvent(analytics.events.auth_invalid_email, {
          what: 'invalid_email_format',
          why: 'validation_failed',
        });
        return;
      }

      setIsLoading(true);
      setHasError(false);
      setErrorMessage('');

      void analytics.trackEvent(analytics.events.auth_login_code_requested, {
        what: 'login_code_request_started',
        why: 'user_authentication',
      });

      try {
        await requestLoginCode(trimmedEmail);
        void analytics.trackEvent(analytics.events.auth_login_code_request_success, {
          what: 'login_code_sent',
          why: 'user_authentication',
        });
        onRequestSent(trimmedEmail);
      } catch (e) {
        setHasError(true);
        setErrorMessage(messageForLoginFailure(e));
        void analytics.trackEvent(analytics.events.auth_login_code_request_failed, {
          what: 'login_code_request_failed',
          why: 'network_or_server_error',
        });
      } finally {
        setIsLoading(false);
      }
    },
    [email, requestLoginCode],
  );

  return {
    email,
    hasError,
    errorMessage,
    isLoading,
    handleEmailChange,
    handleContinue,
  };
};
