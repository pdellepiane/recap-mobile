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
 * Tokens survive Clip → full-app via the App Group container (and keychain when sharing is entitled).
 * After login or authenticated launch/open, the full Recap app calls POST `/api/clip/merge`
 * (`ClipMergeSync` / `loginWithCode`). The App Clip never sends that request.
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

/** Dual-open camera URL: App Clip if Recap is absent, Recap camera if installed. */
export function buildClipEventCameraInvocationUrl(
  eventId: string,
  options?: { invitationCode?: string; title?: string },
): string {
  const base = `${buildClipEventInvocationUrl(eventId)}/camera`;
  const params = new URLSearchParams();
  const code = options?.invitationCode?.trim();
  if (code) {
    params.set('code', code);
  }
  const title = options?.title?.trim();
  if (title) {
    params.set('title', title);
  }
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}
