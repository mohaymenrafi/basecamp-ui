import { z } from "zod";
import { isApiError } from "@/lib/api-error";

/** Copy for the add member form (PRD 11.12, 17.3). */
export const MEMBER_MESSAGES = {
  email: "Enter a valid email.",
  notRegistered:
    "No account uses this email. Ask the person to register first.",
  alreadyMember: "This person is already a member.",
} as const;

/** The Role options, in order. "Owner" is never one of them (FR-MEM-07). */
export const ADDABLE_ROLES = ["member", "admin"] as const;

/** Add member (PRD 16.2): a valid email and the role Admin or Member. */
export const addMemberSchema = z.object({
  email: z.string().trim().pipe(z.email(MEMBER_MESSAGES.email)),
  role: z.enum(ADDABLE_ROLES),
});

export type AddMemberValues = z.input<typeof addMemberSchema>;
export type AddMemberOutput = z.output<typeof addMemberSchema>;

/**
 * The Email field message for an add member error (FR-MEM-04). The decision
 * uses the status, not the API message. `undefined` for every other error.
 */
export function addMemberEmailError(error: unknown): string | undefined {
  if (!isApiError(error)) return undefined;
  if (error.status === 404) return MEMBER_MESSAGES.notRegistered;
  if (error.status === 409) return MEMBER_MESSAGES.alreadyMember;
  return undefined;
}
