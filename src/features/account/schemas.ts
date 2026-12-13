import { z } from "zod";
import { isApiError } from "@/lib/api-error";
import { AUTH_MESSAGES } from "@/features/auth/schemas";

/** Change-password copy (PRD 11.14, account spec). */
export const ACCOUNT_MESSAGES = {
  currentRequired: "Enter your current password.",
  wrongCurrent: "The current password is not correct.",
  changed: "Password changed.",
} as const;

/**
 * Change password (PRD 11.14, 16.2): New password needs 6 or more characters
 * and Confirm new password must match it. Passwords are never trimmed.
 */
export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, ACCOUNT_MESSAGES.currentRequired),
    newPassword: z.string().min(6, AUTH_MESSAGES.password),
    confirmPassword: z.string(),
  })
  .refine((values) => values.confirmPassword === values.newPassword, {
    message: AUTH_MESSAGES.passwordMismatch,
    path: ["confirmPassword"],
  });

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>;

export const EMPTY_CHANGE_PASSWORD: ChangePasswordValues = {
  oldPassword: "",
  newPassword: "",
  confirmPassword: "",
};

/**
 * Where a change-password error goes:
 * - `wrong-current`: a 400, shown on Current password.
 * - `global`: network, 429 and 5xx follow the global rules (PRD 17.1).
 * - `form`: any other 4xx goes to the fields or the form error. A 422 has
 *   fields; a 403 says why (the shared demo accounts keep their password).
 */
export function changePasswordErrorTarget(
  error: unknown,
): "wrong-current" | "global" | "form" {
  const status = isApiError(error) ? error.status : 0;
  if (status === 400) return "wrong-current";
  if (status === 0 || status === 429 || status >= 500) {
    return "global";
  }
  return "form";
}
