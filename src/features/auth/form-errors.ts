import type { FieldValues, UseFormReturn } from "react-hook-form";
import {
  ApiError,
  SERVER_FORM_ERROR,
  applyServerErrors,
  isApiError,
} from "@/lib/api-error";

/** Form error copy for the auth screens (PRD 11.1, 11.2). */
export const AUTH_FORM_ERRORS = {
  credentials: "The email, username, or password is not correct.",
  rateLimited: "Too many attempts. Wait one minute and try again.",
  network: "The server did not respond. Check your connection and try again.",
  conflict: "This email or username is already in use.",
  server: "Something went wrong. Try again.",
} as const;

type AuthForm<T extends FieldValues> = Pick<
  UseFormReturn<T>,
  "setError" | "getValues"
>;

function setFormError<T extends FieldValues>(
  form: AuthForm<T>,
  message: string,
): void {
  form.setError(SERVER_FORM_ERROR, { type: "server", message });
}

/** Statuses every auth form shows the same way. Returns false when not handled. */
function applyCommonErrors<T extends FieldValues>(
  form: AuthForm<T>,
  error: unknown,
): boolean {
  if (!isApiError(error) || error.status === 0) {
    setFormError(form, AUTH_FORM_ERRORS.network);
  } else if (error.status === 429) {
    setFormError(form, AUTH_FORM_ERRORS.rateLimited);
  } else if (error.status >= 500) {
    setFormError(form, AUTH_FORM_ERRORS.server);
  } else {
    return false;
  }
  return true;
}

/**
 * Login errors (PRD 11.1). 400, 401 and 404 share one message so an unknown
 * user and a wrong password look the same. The API reports `email` or
 * `username` field errors; the form has one `identifier` field for both.
 */
export function applyLoginError<T extends FieldValues>(
  form: AuthForm<T>,
  error: unknown,
): void {
  if (applyCommonErrors(form, error) || !isApiError(error)) return;

  if ([400, 401, 404].includes(error.status)) {
    setFormError(form, AUTH_FORM_ERRORS.credentials);
    return;
  }

  const fieldErrors = { ...error.fieldErrors };
  const identifierError = fieldErrors.email ?? fieldErrors.username;
  delete fieldErrors.email;
  delete fieldErrors.username;
  if (identifierError) fieldErrors.identifier = identifierError;

  applyServerErrors(
    form,
    new ApiError({
      status: error.status,
      code: error.code,
      message: error.message,
      fieldErrors,
      formErrors: error.formErrors,
    }),
  );
}

/** Register errors (PRD 11.2): 409 has its own copy, 422 maps to the fields. */
export function applyRegisterError<T extends FieldValues>(
  form: AuthForm<T>,
  error: unknown,
): void {
  if (applyCommonErrors(form, error) || !isApiError(error)) return;

  if (error.status === 409) {
    setFormError(form, AUTH_FORM_ERRORS.conflict);
    return;
  }
  applyServerErrors(form, error);
}
