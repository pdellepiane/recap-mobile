const CODE_LENGTH = 6;

/** Normalizes user/deeplink input to uppercase alphanumeric (max 6 chars). */
export function normalizeInvitationCode(value: string): string {
  return value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, CODE_LENGTH);
}

export function isValidInvitationCode(code: string): boolean {
  return new RegExp(`^[A-Z0-9]{${CODE_LENGTH}}$`).test(code);
}

export const INVITATION_CODE_LENGTH = CODE_LENGTH;
