const DEFAULT_ONELINK_DOMAIN = 'apprecap.onelink.me';
const DEFAULT_ONELINK_PATH_PREFIX = '/P3tf';

function oneLinkDomain(): string {
  const fromEnv = process.env.EXPO_PUBLIC_APPSFLYER_UNIVERSAL_LINK_DOMAINS?.split(',')[0]?.trim();
  return fromEnv || DEFAULT_ONELINK_DOMAIN;
}

function oneLinkPathPrefix(): string {
  const fromEnv = process.env.EXPO_PUBLIC_APPSFLYER_ONELINK_PATH_PREFIX?.trim();
  return fromEnv || DEFAULT_ONELINK_PATH_PREFIX;
}

/** AppsFlyer OneLink invite URL shared from event detail. */
export function buildEventInviteShareUrl(invitationCode: string): string {
  const code = invitationCode.trim();
  const domain = oneLinkDomain();
  const prefix = oneLinkPathPrefix().replace(/\/$/, '');
  return `https://${domain}${prefix}/invite?code=${encodeURIComponent(code)}`;
}
