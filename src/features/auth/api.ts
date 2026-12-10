import {
  forgotPassword as forgotPasswordRequest,
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
  resendEmailVerification,
  resetPassword as resetPasswordRequest,
  verifyEmail as verifyEmailRequest,
} from "@/api/generated/sdk.gen";
import { unwrap } from "@/lib/api-client";
import type { CurrentUser } from "@/types/api";

export interface LoginInput {
  /** An email when it contains `@`, otherwise a username (FR-AUTH-07). */
  identifier: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  username: string;
  password: string;
}

/** The login body: `email` or `username`, never both (FR-AUTH-07). */
export function toLoginBody({ identifier, password }: LoginInput) {
  return identifier.includes("@")
    ? { email: identifier, password }
    : { username: identifier, password };
}

/**
 * Starts a session. The API sets the cookies; the tokens in the response body
 * are never read (NFR-12), so this resolves to nothing.
 */
export async function login(input: LoginInput): Promise<void> {
  await loginUser({ body: toLoginBody(input) });
}

/** Creates an account. The API starts no session for it (D-16). */
export async function register(input: RegisterInput): Promise<CurrentUser> {
  return unwrap(await registerUser({ body: input })).user;
}

export async function logout(): Promise<void> {
  await logoutUser();
}

/** Verifies an email with the token from the link (PRD 11.5). */
export async function verifyEmail(token: string): Promise<void> {
  await verifyEmailRequest({ path: { verificationToken: token } });
}

/** Asks for a password reset link (PRD 11.3). */
export async function forgotPassword(email: string): Promise<void> {
  await forgotPasswordRequest({ body: { email } });
}

/** Sets a new password with the token from the reset link (PRD 11.4). */
export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<void> {
  await resetPasswordRequest({
    path: { resetToken: token },
    body: { newPassword },
  });
}

/**
 * Asks for a new verification link (PRD 11.15). Unused until BE-25: the
 * generated body type is still `never`, so the body is cast until
 * `pnpm api:generate` picks up `{ email }`.
 */
export async function resendVerification(email: string): Promise<void> {
  await resendEmailVerification({ body: { email } });
}

/** `silentAuth`: a probe that must not emit "session ended" on a failed refresh. */
export async function fetchMe({
  silentAuth = false,
}: { silentAuth?: boolean } = {}): Promise<CurrentUser> {
  return unwrap(await getCurrentUser({ meta: { silentAuth } }));
}
