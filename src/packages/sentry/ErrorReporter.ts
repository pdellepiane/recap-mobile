import type { ComponentType } from 'react';

export type ErrorReporterLevel = 'fatal' | 'error' | 'warning' | 'info' | 'debug';

export type ErrorReporterUser = {
  id?: string;
  email?: string;
  username?: string;
};

export type ErrorReporterBreadcrumb = {
  message: string;
  category?: string;
  level?: ErrorReporterLevel;
  data?: Record<string, unknown>;
};

/** Extra key/values attached to a single event. */
export type ErrorReporterContext = Record<string, unknown>;

/**
 * Error reporting abstraction. Every method is safe to call when reporting is
 * disabled (no DSN, dev build) — it simply does nothing.
 */
export type ErrorReporter = {
  /** `true` once a DSN is configured and the SDK was allowed to start. */
  readonly enabled: boolean;
  /** Starts the SDK. Idempotent; call once at module scope of the root layout. */
  init(): void;
  captureException(error: unknown, context?: ErrorReporterContext): void;
  captureMessage(message: string, level?: ErrorReporterLevel, context?: ErrorReporterContext): void;
  addBreadcrumb(breadcrumb: ErrorReporterBreadcrumb): void;
  /** Pass `null` on sign-out. */
  setUser(user: ErrorReporterUser | null): void;
  setTag(key: string, value: string): void;
  /** Wraps the root component (touch breadcrumbs, app-start spans, error boundary). */
  wrap<P extends Record<string, unknown>>(component: ComponentType<P>): ComponentType<P>;
};
