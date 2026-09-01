/** Native App Clip target is included in iOS builds via `@bacons/apple-targets`. */
export const APP_CLIP_ENABLED = true;

/**
 * App Clip product config (native target + invocation URLs).
 *
 * Physical venue QR should encode the AppsFlyer OneLink invite:
 *   `https://apprecap.onelink.me/P3tf/invite?code={invitationCode}`
 *
 * The Clip parses `code` / `invitation_code`, then GET `/api/clip/event/{code}`.
 * Register the OneLink host as an App Clip Advanced Experience in App Store Connect
 * (and as an associated domain on the Clip target).
 *
 * Guest identity lives in the native Clip (`ClipKeychainStore` / clip start token).
 * Tokens can survive Clip → full-app install via shared keychain (iOS 15.4+)
 * when App Groups / keychain access group is set. After login, the full app calls
 * POST /api/clip/merge (`ClipMergeSync`) to attach anonymous clip guests to the account.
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
