const CODE_LENGTH = 6;

/** Normalizes user/deeplink input to uppercase alphanumeric (max 6 chars). */
export function normalizeInvitationCode(value: string): string {
  return value
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, CODE_LENGTH);
}

export function isValidInvitationCode(code: string): boolean {
  return new RegExp(`^[A-Z0-9]{${CODE_LENGTH}}$`).test(code);
}

/** Reads a 6-char invite code from OneLink / HTTPS URLs (`?code=` or `?invitation_code=`). */
export function parseInvitationCodeFromUrl(value: string): string | null {
  try {
    const url = new URL(value.trim());
    const raw = url.searchParams.get('code') ?? url.searchParams.get('invitation_code');
    if (!raw) {
      return null;
    }
    const normalized = normalizeInvitationCode(raw);
    return isValidInvitationCode(normalized) ? normalized : null;
  } catch {
    return null;
  }
}

export const INVITATION_CODE_LENGTH = CODE_LENGTH;
