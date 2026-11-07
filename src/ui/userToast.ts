import { InteractionManager } from 'react-native';

export type UserToastVariant = 'default' | 'success' | 'banner';

/** `local` = modal/sheet {@link UserToastHost}; `root` = app-level host under native modals. */
export type UserToastSurface = 'root' | 'local';

export type UserToastPayload = {
  id: number;
  message: string;
  variant: UserToastVariant;
  surface: UserToastSurface;
};

const DEFAULT_DURATION_MS = 3000;

type Listener = () => void;

const listeners = new Set<Listener>();
let toastSnapshot: UserToastPayload | null = null;
let hideTimer: ReturnType<typeof setTimeout> | null = null;

function emitChange() {
  listeners.forEach((listener) => listener());
}

export function getUserToastSnapshot(): UserToastPayload | null {
  return toastSnapshot;
}

export function subscribeUserToast(listener: Listener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function showUserToast(
  message: string,
  options?: {
    variant?: UserToastVariant;
    durationMs?: number;
    surface?: UserToastSurface;
  },
): void {
  const trimmed = message.trim();
  if (!trimmed) {
    return;
  }

  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }

  const variant = options?.variant ?? 'default';
  const durationMs = options?.durationMs ?? DEFAULT_DURATION_MS;
  const surface = options?.surface ?? 'root';

  toastSnapshot = { id: Date.now(), message: trimmed, variant, surface };
  emitChange();

  hideTimer = setTimeout(() => {
    toastSnapshot = null;
    emitChange();
    hideTimer = null;
  }, durationMs);
}

export function showSuccessToast(
  message: string,
  options?: { durationMs?: number; surface?: UserToastSurface },
): void {
  showUserToast(message, { variant: 'success', ...options });
}

/** Show toast after navigation transitions settle (safe to call right after `goBack()`). */
export function showSuccessToastAfterNavigation(message: string): void {
  InteractionManager.runAfterInteractions(() => {
    showSuccessToast(message);
  });
}
