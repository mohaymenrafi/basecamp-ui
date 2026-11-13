import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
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

/** `silentAuth`: a probe that must not emit "session ended" on a failed refresh. */
export async function fetchMe({
  silentAuth = false,
}: { silentAuth?: boolean } = {}): Promise<CurrentUser> {
  return unwrap(await getCurrentUser({ meta: { silentAuth } }));
}
