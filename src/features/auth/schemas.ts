import { z } from "zod";

/** Field messages (PRD 11.2). Login reuses them for the same rules (PRD 16.2). */
export const AUTH_MESSAGES = {
  identifierRequired: "Enter your email or username.",
  email: "Enter a valid email.",
  username: "Use 3 or more characters.",
  password: "Use 6 or more characters.",
  passwordMismatch: "The passwords do not match.",
} as const;

const password = z.string().min(6, AUTH_MESSAGES.password);

/**
 * Login (PRD 16.2): the identifier is required. With `@` it must be a valid
 * email; without `@` it needs 3 or more characters and is sent in lowercase.
 */
export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1, AUTH_MESSAGES.identifierRequired)
    .superRefine((value, ctx) => {
      if (value === "") return;
      if (value.includes("@")) {
        if (!z.email().safeParse(value).success) {
          ctx.addIssue({ code: "custom", message: AUTH_MESSAGES.email });
        }
      } else if (value.length < 3) {
        ctx.addIssue({ code: "custom", message: AUTH_MESSAGES.username });
      }
    })
    .transform((value) => (value.includes("@") ? value : value.toLowerCase())),
  password,
});

export type LoginValues = z.input<typeof loginSchema>;
export type LoginOutput = z.output<typeof loginSchema>;

/** Register (PRD 11.2, 16.2). */
export const registerSchema = z
  .object({
    email: z.string().trim().pipe(z.email(AUTH_MESSAGES.email)),
    username: z.string().trim().toLowerCase().min(3, AUTH_MESSAGES.username),
    password,
    confirmPassword: z.string(),
  })
  .refine((values) => values.confirmPassword === values.password, {
    message: AUTH_MESSAGES.passwordMismatch,
    path: ["confirmPassword"],
  });

export type RegisterValues = z.input<typeof registerSchema>;
export type RegisterOutput = z.output<typeof registerSchema>;

/** Forgot password (PRD 11.3). */
export const forgotPasswordSchema = z.object({
  email: z.string().trim().pipe(z.email(AUTH_MESSAGES.email)),
});

export type ForgotPasswordValues = z.input<typeof forgotPasswordSchema>;
export type ForgotPasswordOutput = z.output<typeof forgotPasswordSchema>;

/** Reset password (PRD 11.4): the same password and confirm rules as register. */
export const resetPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string(),
  })
  .refine((values) => values.confirmPassword === values.password, {
    message: AUTH_MESSAGES.passwordMismatch,
    path: ["confirmPassword"],
  });

export type ResetPasswordValues = z.input<typeof resetPasswordSchema>;
export type ResetPasswordOutput = z.output<typeof resetPasswordSchema>;
