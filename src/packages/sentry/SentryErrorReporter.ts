import type {
  ErrorReporter,
  ErrorReporterBreadcrumb,
  ErrorReporterContext,
  ErrorReporterLevel,
  ErrorReporterUser,
} from './ErrorReporter';
import * as Sentry from '@sentry/react-native';
import type { ComponentType } from 'react';

export type SentryConfig = {
  /** Public DSN. Empty/undefined keeps the reporter inert. */
  dsn?: string;
  /** e.g. `development`, `preview`, `production`. */
  environment?: string;
  /** Leave empty: the native SDK derives `bundleId@version+build` itself. */
  release?: string;
  dist?: string;
  /** 0–1. Defaults to 0.2. */
  tracesSampleRate?: number;
  /** Report from `__DEV__` builds too. Defaults to false. */
  enableInDev?: boolean;
  /** Verbose SDK logging. */
  debug?: boolean;
};

type Integration = ReturnType<typeof Sentry.reactNativeTracingIntegration>;

/**
 * Sentry adapter. Wraps `@sentry/react-native` behind the `ErrorReporter` port
 * so features never import the SDK directly. Self-contained (no app imports)
 * so the folder can be copied to other Expo apps as-is.
 */
export class SentryErrorReporter implements ErrorReporter {
  readonly enabled: boolean;
  private readonly config: SentryConfig;
  private started = false;

  constructor(config: SentryConfig) {
    const dsn = config.dsn?.trim();
    this.config = { ...config, dsn };
    this.enabled = Boolean(dsn) && (!__DEV__ || config.enableInDev === true);
  }

  init(): void {
    if (!this.enabled || this.started) return;
    this.started = true;
    try {
      Sentry.init({
        dsn: this.config.dsn,
        environment: this.config.environment,
        release: this.config.release || undefined,
        dist: this.config.dist || undefined,
        debug: this.config.debug ?? false,
        tracesSampleRate: this.config.tracesSampleRate ?? 0.2,
        sendDefaultPii: false,
        integrations: navigationIntegrations(),
      });
    } catch (error) {
      if (__DEV__) console.warn('[SentryErrorReporter] init failed', error);
    }
  }

  captureException(error: unknown, context?: ErrorReporterContext): void {
    if (!this.started) {
      if (__DEV__) console.warn('[ErrorReporter]', error, context ?? '');
      return;
    }
    Sentry.captureException(error, context ? { extra: context } : undefined);
  }

  captureMessage(
    message: string,
    level: ErrorReporterLevel = 'info',
    context?: ErrorReporterContext,
  ): void {
    if (!this.started) return;
    Sentry.captureMessage(message, { level, extra: context });
  }

  addBreadcrumb(breadcrumb: ErrorReporterBreadcrumb): void {
    if (!this.started) return;
    Sentry.addBreadcrumb(breadcrumb);
  }

  setUser(user: ErrorReporterUser | null): void {
    if (!this.started) return;
    Sentry.setUser(user);
  }

  setTag(key: string, value: string): void {
    if (!this.started) return;
    Sentry.setTag(key, value);
  }

  wrap<P extends Record<string, unknown>>(component: ComponentType<P>): ComponentType<P> {
    return this.started ? Sentry.wrap(component) : component;
  }
}

/**
 * Expo Router screen tracking. `expoRouterIntegration` only exists in
 * `@sentry/react-native` 8+, so look it up dynamically to stay copy-paste
 * compatible with apps on older SDKs (they just skip route spans).
 */
function navigationIntegrations(): Integration[] {
  const factory = (Sentry as unknown as { expoRouterIntegration?: () => Integration })
    .expoRouterIntegration;
  return typeof factory === 'function' ? [factory()] : [];
}
