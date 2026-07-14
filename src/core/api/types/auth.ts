/**
 * Wire types for POST /api/auth/* (email OTP login, JWT, logout) and GET /api/user/me.
 */

export type RequestLoginCodeBody = {
  email: string;
};

export type RequestLoginCodeResponse = {
  status: boolean;
  message: string;
};

export type LoginCodeBody = {
  email: string;
  /** 6-digit numeric string */
  code: string;
};

/**
 * User resource from POST /api/auth/login-code or GET /api/user/me (`data`).
 */
export type LoginCodeUserPayload = {
  id: number;
  email: string;
  firstname: string | null;
  lastname: string | null;
  full_name: string;
  /** Profile image path or URL from GET /api/user/me */
  avatar?: string | null;
  created_at: string | null;
  updated_at: string | null;
};

/** GET /api/user/me */
export type CurrentUserMeResponse = {
  data: LoginCodeUserPayload | null;
  status: boolean;
  errors: unknown;
  error: string | null;
};

/** POST /api/auth/login-code success body (`status` + `user` + JWT fields). */
export type LoginCodeSuccessResponse = {
  status: boolean;
  user: LoginCodeUserPayload;
  token: string | null;
  token_type: string;
  expires_in: number;
};

export type LogoutSuccessResponse = {
  message: string;
};

/** DELETE /api/user — schedules account deletion. */
export type DeleteAccountResponse = {
  data: {
    deletion_scheduled_at: string;
  } | null;
  status: boolean;
  errors: unknown;
  error: string | null;
};

export type ValidationErrorResponse = {
  status: boolean;
  errors: Record<string, string[] | string>;
};

export type SimpleStatusErrorResponse = {
  status: boolean;
  error: string;
};

export type LogoutUnauthorizedResponse = {
  message: string;
};

export type ApiErrorBody =
  | ValidationErrorResponse
  | SimpleStatusErrorResponse
  | LogoutUnauthorizedResponse
  | Record<string, unknown>;
