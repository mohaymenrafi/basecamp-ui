import type { FieldValues, Path, UseFormReturn } from "react-hook-form";

/** Message for a request that never reached the API (PRD 17.1). */
export const NETWORK_ERROR_MESSAGE = "The server did not respond. Try again.";
const FALLBACK_MESSAGE = "Something went wrong. Try again.";

/**
 * The one error type every failed request rejects with (PRD 13.3).
 * Decisions use `code`, never `message`.
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly fieldErrors: Record<string, string>;
  readonly formErrors: string[];

  constructor(init: {
    status: number;
    code: string;
    message: string;
    fieldErrors?: Record<string, string>;
    formErrors?: string[];
  }) {
    super(init.message);
    this.name = "ApiError";
    this.status = init.status;
    this.code = init.code;
    this.fieldErrors = init.fieldErrors ?? {};
    this.formErrors = init.formErrors ?? [];
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError;
}

type ErrorItem = string | { field?: unknown; message?: unknown };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Turns anything a request can fail with into an `ApiError` (PRD 13.2, 13.3).
 *
 * @param error  The parsed error body (JSON object or text), or the thrown error.
 * @param status The HTTP status, or `undefined` when no response arrived.
 */
export function toApiError(error: unknown, status?: number): ApiError {
  if (error instanceof ApiError) return error;

  if (status === undefined || status === 0) {
    return new ApiError({
      status: 0,
      code: "NETWORK_ERROR",
      message: NETWORK_ERROR_MESSAGE,
    });
  }

  if (!isRecord(error) || typeof error.code !== "string") {
    // A non-JSON body (a proxy page, an empty 502) or an unknown shape.
    return new ApiError({
      status,
      code: "INTERNAL",
      message: FALLBACK_MESSAGE,
    });
  }

  const fieldErrors: Record<string, string> = {};
  const formErrors: string[] = [];
  const items: ErrorItem[] = Array.isArray(error.errors) ? error.errors : [];
  for (const item of items) {
    if (typeof item === "string") {
      formErrors.push(item);
    } else if (isRecord(item) && typeof item.message === "string") {
      if (typeof item.field === "string" && item.field !== "") {
        fieldErrors[item.field] ??= item.message;
      } else {
        formErrors.push(item.message);
      }
    }
  }

  return new ApiError({
    status,
    code: error.code,
    message:
      typeof error.message === "string" && error.message !== ""
        ? error.message
        : FALLBACK_MESSAGE,
    fieldErrors,
    formErrors,
  });
}

/** The React Hook Form key that holds server messages without a field. */
export const SERVER_FORM_ERROR = "root.server" as const;

/**
 * Puts each `fieldErrors` entry on the form field with the same name and the
 * remaining messages in the form error area (`errors.root.server`) (PRD 13.3).
 * A field the form does not have counts as a form error, so no message is lost.
 */
export function applyServerErrors<T extends FieldValues>(
  form: Pick<UseFormReturn<T>, "setError" | "getValues">,
  error: unknown,
): void {
  const apiError = toApiError(error, isApiError(error) ? error.status : 0);
  const values = form.getValues() as Record<string, unknown>;
  const rest = [...apiError.formErrors];
  let placed = 0;

  for (const [field, message] of Object.entries(apiError.fieldErrors)) {
    if (field in values) {
      form.setError(field as Path<T>, { type: "server", message });
      placed += 1;
    } else {
      rest.push(message);
    }
  }

  // With no item at all (a 409, a 500), the API message is the form error.
  if (rest.length > 0 || placed === 0) {
    form.setError(SERVER_FORM_ERROR, {
      type: "server",
      message: rest.length > 0 ? rest.join(" ") : apiError.message,
    });
  }
}
