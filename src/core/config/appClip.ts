/** Native App Clip is opt-in: set EXPO_PUBLIC_APP_CLIP_ENABLED=true in app.config.js / EAS env. */
export const APP_CLIP_ENABLED = process.env.EXPO_PUBLIC_APP_CLIP_ENABLED === 'true';

/**
 * App Clip product config (native target + invocation URLs).
 *
 * Physical venue QR should encode:
 *   `https://{appClipInvocationHost}/e/{eventId}`
 *
 * Register that host as an App Clip Advanced Experience in App Store Connect
 * (and as an associated domain on the Clip target). Prefer a dedicated clip host
 * so the full-app OneLink domain stays separate.
 *
 * Guest identity lives in the native Clip (`ClipKeychainStore` / `ClipGuestAPI`).
 * Tokens can survive Clip → full-app install via shared keychain (iOS 15.4+)
 * when App Groups / keychain access group is set.
 */

export const APP_CLIP_BUNDLE_ID_SUFFIX = 'Clip';

export const APP_CLIP_GROUP_IDENTIFIER = 'group.com.sinenvolturas.recap';

/** Default invocation host until EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST is set. */
export const APP_CLIP_INVOCATION_HOST =
  process.env.EXPO_PUBLIC_APP_CLIP_INVOCATION_HOST?.trim() || 'clip.recap.sinenvolturas.com';

export function buildClipEventInvocationUrl(eventId: string): string {
  const id = eventId.trim();
  return `https://${APP_CLIP_INVOCATION_HOST}/e/${encodeURIComponent(id)}`;
}
