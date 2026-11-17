import analytics from '@/src/core/analytics';
import { registerSessionExpiredHandler } from '@/src/core/auth/sessionExpiredBridge';
import { authRepository, notificationRepository, purchases } from '@/src/core/di/container';
import { getAuthAccessToken, setAuthAccessToken } from '@/src/core/http/authSession';
import { isAbortError } from '@/src/core/http/isAbortError';
import type { AuthSession } from '@/src/domain/entities';
import {
  clearPersistedSession,
  loadPersistedSession,
  persistSessionSnapshot,
} from '@/src/features/auth/data/sessionStorage';
import { mergePendingClipSessions } from '@/src/features/clip/data/mergePendingClipSessions';
import { refreshAfterClipMerge } from '@/src/features/clip/data/refreshAfterClipMerge';
import * as SplashScreen from 'expo-splash-screen';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

/** `purchases_status` is sent once per app launch, not on every session change. */
let purchasesStatusTracked = false;

SplashScreen.preventAutoHideAsync().catch(() => undefined);

type AuthContextValue = {
  isReady: boolean;
  session: AuthSession | null;
  requestLoginCode: (email: string) => Promise<void>;
  loginWithCode: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  /** DELETE /api/user — schedules deletion, then clears local session (signed out). */
  deleteAccount: () => Promise<void>;
  /** GET /api/user/me — updates session + SecureStore when successful. */
  refreshUser: () => Promise<boolean>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isReady, setIsReady] = useState(false);
  const [session, setSession] = useState<AuthSession | null>(null);
  const refreshGenerationRef = useRef(0);
  const refreshAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const persisted = await loadPersistedSession();
        if (cancelled) {
          return;
        }
        if (persisted) {
          setAuthAccessToken(persisted.token);
          setSession({ user: persisted.user });
        } else {
          setAuthAccessToken(null);
        }
      } finally {
        if (!cancelled) {
          setIsReady(true);
          SplashScreen.hideAsync().catch(() => undefined);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshUser = useCallback(async (): Promise<boolean> => {
    const access = getAuthAccessToken()?.trim();
    if (!access) {
      return false;
    }
    refreshAbortRef.current?.abort();
    const controller = new AbortController();
    refreshAbortRef.current = controller;
    const generation = ++refreshGenerationRef.current;
    try {
      const user = await authRepository.fetchCurrentUser({ signal: controller.signal });
      if (generation !== refreshGenerationRef.current) {
        return false;
      }
      await persistSessionSnapshot(access, user);
      if (generation !== refreshGenerationRef.current) {
        return false;
      }
      setSession({ user });
      return true;
    } catch (e) {
      if (isAbortError(e)) {
        return false;
      }
      return false;
    } finally {
      if (refreshAbortRef.current === controller) {
        refreshAbortRef.current = null;
      }
    }
  }, []);

  /** After cold start, reconcile profile with GET /api/user/me (keeps cached user if request fails). */
  useEffect(() => {
    if (!isReady || !getAuthAccessToken()?.trim()) {
      return;
    }
    void refreshUser();
  }, [isReady, refreshUser]);

  useEffect(() => {
    registerSessionExpiredHandler(() => {
      refreshGenerationRef.current += 1;
      refreshAbortRef.current?.abort();
      refreshAbortRef.current = null;
      analytics.clearAll();
      setSession(null);
    });
    return () => {
      registerSessionExpiredHandler(null);
    };
  }, []);

  const requestLoginCode = useCallback(async (email: string) => {
    await authRepository.requestLoginCode(email);
  }, []);

  const loginWithCode = useCallback(
    async (email: string, code: string) => {
      const user = await authRepository.loginWithCode(email, code);
      const access = getAuthAccessToken();
      if (!access) {
        throw new Error('Missing access token after login');
      }
      await persistSessionSnapshot(access, user);
      try {
        const result = await mergePendingClipSessions('login');
        if (result.mergedEventIds.length > 0) {
          refreshAfterClipMerge(result.mergedEventIds);
        }
      } catch {
        // Login already succeeded; clip merge retries on the next authenticated launch/open.
      }
      setSession({ user });
      await refreshUser();
    },
    [refreshUser],
  );

  useEffect(() => {
    if (!isReady) {
      return;
    }
    void purchases
      .configure(session?.user.id)
      .then(
        () => true,
        () => false,
      )
      .then((configured) => {
        if (purchasesStatusTracked) {
          return;
        }
        purchasesStatusTracked = true;
        void analytics.trackEvent(analytics.events.purchases_status, {
          what: 'purchases_status',
          why: 'app_start',
          purchases_configured: configured,
          ...purchases.getDiagnostics(),
        });
      });
  }, [isReady, session?.user.id]);

  const clearLocalSession = useCallback(async () => {
    setAuthAccessToken(null);
    await clearPersistedSession();
    analytics.clearAll();
    try {
      await purchases.logOut();
      console.log('AuthProvider: purchases logged out');
    } catch {
      // Billing must never block logout.
    }
    setSession(null);
  }, []);

  const logout = useCallback(async () => {
    refreshGenerationRef.current += 1;
    refreshAbortRef.current?.abort();
    refreshAbortRef.current = null;
    try {
      try {
        await notificationRepository.deletePushToken();
      } catch {
        // Best effort — proceed with logout even if token removal fails.
      }
      await authRepository.logout();
    } finally {
      await clearLocalSession();
    }
  }, [clearLocalSession]);

  const deleteAccount = useCallback(async () => {
    refreshGenerationRef.current += 1;
    refreshAbortRef.current?.abort();
    refreshAbortRef.current = null;
    try {
      await notificationRepository.deletePushToken();
    } catch {
      // Best effort — proceed with account deletion even if token removal fails.
    }
    await authRepository.deleteAccount();
    await clearLocalSession();
  }, [clearLocalSession]);

  const value = useMemo(
    () => ({
      isReady,
      session,
      requestLoginCode,
      loginWithCode,
      logout,
      deleteAccount,
      refreshUser,
    }),
    [isReady, session, requestLoginCode, loginWithCode, logout, deleteAccount, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/** App auth/session for invited members (accounts created on the web). */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
