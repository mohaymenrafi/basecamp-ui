import { act, renderHook } from "@testing-library/react";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";
import { fail } from "@/test/msw/fixtures";
import { ApiError, applyServerErrors, toApiError } from "./api-error";

describe("toApiError", () => {
  it("maps 422 object errors to fieldErrors", () => {
    const error = toApiError(
      fail(422, "VALIDATION_FAILED", "Received data is not valid", [
        { field: "title", message: "Task title is required" },
      ]),
      422,
    );
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.code).toBe("VALIDATION_FAILED");
    expect(error.fieldErrors).toEqual({ title: "Task title is required" });
    expect(error.formErrors).toEqual([]);
  });

  it("maps 400 string errors to formErrors", () => {
    const error = toApiError(
      fail(400, "VALIDATION_FAILED", "Bad", ["Name is too short"]),
      400,
    );
    expect(error.formErrors).toEqual(["Name is too short"]);
    expect(error.fieldErrors).toEqual({});
  });

  it("keeps the message and code with an empty errors array", () => {
    const error = toApiError(fail(404, "NOT_FOUND", "Project not found"), 404);
    expect(error.code).toBe("NOT_FOUND");
    expect(error.message).toBe("Project not found");
  });

  it("maps a failed fetch to status 0 and NETWORK_ERROR", () => {
    const error = toApiError(new TypeError("Failed to fetch"), undefined);
    expect(error.status).toBe(0);
    expect(error.code).toBe("NETWORK_ERROR");
    expect(error.message).toBe("The server did not respond. Try again.");
  });

  it("maps a non-JSON body to INTERNAL with the response status", () => {
    const error = toApiError("<html>Bad gateway</html>", 502);
    expect(error.status).toBe(502);
    expect(error.code).toBe("INTERNAL");
  });

  it("returns an ApiError unchanged", () => {
    const original = new ApiError({
      status: 409,
      code: "CONFLICT",
      message: "Taken",
    });
    expect(toApiError(original, 500)).toBe(original);
  });
});

/** `formState` is a proxy: read `errors` during render so updates re-render. */
function useWatchedForm<T extends Record<string, string>>(defaultValues: T) {
  const form = useForm<T>({ defaultValues: defaultValues as never });
  void form.formState.errors;
  return form;
}

describe("applyServerErrors", () => {
  it("puts field errors on fields and the rest in the form error area", () => {
    const { result } = renderHook(() =>
      useWatchedForm({ name: "", description: "" }),
    );
    const error = new ApiError({
      status: 422,
      code: "VALIDATION_FAILED",
      message: "Received data is not valid",
      fieldErrors: { name: "Name is required", unknownField: "Not allowed" },
      formErrors: ["Name is too short"],
    });

    act(() => applyServerErrors(result.current, error));

    const { errors } = result.current.formState;
    expect(errors.name?.message).toBe("Name is required");
    expect(errors.description).toBeUndefined();
    expect(errors.root?.server?.message).toBe("Name is too short Not allowed");
  });

  it("uses the API message when there are no error items", () => {
    const { result } = renderHook(() => useWatchedForm({ name: "" }));
    const error = new ApiError({
      status: 500,
      code: "INTERNAL",
      message: "Server error",
    });

    act(() => applyServerErrors(result.current, error));

    expect(result.current.formState.errors.root?.server?.message).toBe(
      "Server error",
    );
  });
});
