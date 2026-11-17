# sentry

`ErrorReporter` port + `SentryErrorReporter` adapter over `@sentry/react-native`.
Features depend on the port only. The folder has no app imports, so you can copy it into another Expo app as-is.

## Copy into another Expo app

1. Copy this folder to `src/packages/sentry` (or `src/core/sentry`).
2. Run `npx expo install @sentry/react-native`. This picks the SDK that matches your Expo SDK and adds the `@sentry/react-native` config plugin to app.json.
3. In `metro.config.js`, replace `getDefaultConfig(__dirname)` with:
   ```js
   const { getSentryExpoConfig } = require('@sentry/react-native/metro');
   const config = getSentryExpoConfig(__dirname);
   ```
4. Build one instance (for example in the DI container):
   ```ts
   new SentryErrorReporter({
     dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
     environment: process.env.EXPO_PUBLIC_SENTRY_ENVIRONMENT,
   });
   ```
5. In the root `app/_layout.tsx`, start it at module scope and wrap the export:
   ```tsx
   errorReporter.init();
   function RootLayout() {
     /* ... */
   }
   export default errorReporter.wrap(RootLayout);
   ```
6. In `eas.json`, add `"env": { "SENTRY_ALLOW_FAILURE": "true" }` to each build profile. Without it, the iOS build fails when no Sentry auth token is set.

## Env

| Var                                                 | Where            | Notes                                                           |
| --------------------------------------------------- | ---------------- | --------------------------------------------------------------- |
| `EXPO_PUBLIC_SENTRY_DSN`                            | EAS env / `.env` | Public. If empty, the reporter does nothing.                    |
| `EXPO_PUBLIC_SENTRY_ENVIRONMENT`                    | EAS env          | Defaults to `development` in `__DEV__`, otherwise `production`. |
| `SENTRY_AUTH_TOKEN`, `SENTRY_ORG`, `SENTRY_PROJECT` | EAS secrets      | Upload source maps and dSYMs at build time.                     |

`__DEV__` builds never report unless you pass `enableInDev: true`.

## Usage

```ts
errorReporter.captureException(error, { screen: 'checkout' });
errorReporter.setUser({ id, email }); // on sign-in
errorReporter.setUser(null); // on sign-out
errorReporter.addBreadcrumb({ category: 'purchase', message: 'getOfferings', data: { count } });
```

Expo Router screen tracking is turned on automatically with SDK 8+. Older SDKs skip it.
