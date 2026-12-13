import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api-error";
import { changePasswordErrorTarget, changePasswordSchema } from "./schemas";

function messages(values: Record<string, string>) {
  const result = changePasswordSchema.safeParse(values);
  if (result.success) return {};
  return Object.fromEntries(
    result.error.issues.map((issue) => [issue.path.join("."), issue.message]),
  );
}

describe("changePasswordSchema", () => {
  it("accepts a matching new password of 6 or more characters", () => {
    expect(
      changePasswordSchema.safeParse({
        oldPassword: "old",
        newPassword: "secret",
        confirmPassword: "secret",
      }).success,
    ).toBe(true);
  });

  it("asks for 6 or more characters", () => {
    expect(
      messages({
        oldPassword: "old",
        newPassword: "abc",
        confirmPassword: "abc",
      }),
    ).toEqual({ newPassword: "Use 6 or more characters." });
  });

  it("puts a mismatch on the confirmation", () => {
    expect(
      messages({
        oldPassword: "old",
        newPassword: "secret1",
        confirmPassword: "secret2",
      }),
    ).toEqual({ confirmPassword: "The passwords do not match." });
  });

  it("does not trim passwords", () => {
    expect(
      messages({
        oldPassword: "old",
        newPassword: "secret ",
        confirmPassword: "secret",
      }),
    ).toEqual({ confirmPassword: "The passwords do not match." });
  });

  it("requires the current password", () => {
    expect(
      messages({
        oldPassword: "",
        newPassword: "secret",
        confirmPassword: "secret",
      }),
    ).toEqual({ oldPassword: "Enter your current password." });
  });
});

describe("changePasswordErrorTarget", () => {
  const apiError = (status: number) =>
    new ApiError({ status, message: "x", code: "X" });

  it("shows the reason for a 403 in the form", () => {
    expect(changePasswordErrorTarget(apiError(403))).toBe("form");
  });

  it("sends a 400 to Current password", () => {
    expect(changePasswordErrorTarget(apiError(400))).toBe("wrong-current");
  });

  it.each([0, 429, 500, 503])("leaves %i to the global rules", (status) => {
    expect(changePasswordErrorTarget(apiError(status))).toBe("global");
  });

  it("sends a 422 to the form", () => {
    expect(changePasswordErrorTarget(apiError(422))).toBe("form");
  });

  it("treats a non-API error as a network error", () => {
    expect(changePasswordErrorTarget(new TypeError("fetch failed"))).toBe(
      "global",
    );
  });
});
