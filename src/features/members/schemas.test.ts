import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api-error";
import {
  addMemberEmailError,
  addMemberSchema,
  MEMBER_MESSAGES,
} from "./schemas";

function apiError(status: number, code: string): ApiError {
  return new ApiError({ status, code, message: "From the API" });
}

describe("addMemberSchema", () => {
  it("trims the email", () => {
    expect(
      addMemberSchema.parse({ email: "  amy@example.com ", role: "member" })
        .email,
    ).toBe("amy@example.com");
  });

  it("refuses an invalid email with the field message", () => {
    const result = addMemberSchema.safeParse({ email: "amy", role: "member" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(MEMBER_MESSAGES.email);
  });

  it("takes admin and member, and refuses owner", () => {
    const email = "amy@example.com";
    expect(addMemberSchema.safeParse({ email, role: "admin" }).success).toBe(
      true,
    );
    expect(addMemberSchema.safeParse({ email, role: "member" }).success).toBe(
      true,
    );
    expect(addMemberSchema.safeParse({ email, role: "owner" }).success).toBe(
      false,
    );
  });
});

describe("addMemberEmailError", () => {
  it("maps 404 and 409 to the screen copy, not the API message", () => {
    expect(addMemberEmailError(apiError(404, "NOT_FOUND"))).toBe(
      MEMBER_MESSAGES.notRegistered,
    );
    expect(addMemberEmailError(apiError(409, "CONFLICT"))).toBe(
      MEMBER_MESSAGES.alreadyMember,
    );
  });

  it("leaves every other error to the other handlers", () => {
    expect(addMemberEmailError(apiError(422, "VALIDATION_FAILED"))).toBe(
      undefined,
    );
    expect(addMemberEmailError(apiError(500, "INTERNAL"))).toBe(undefined);
    expect(addMemberEmailError(new Error("boom"))).toBe(undefined);
  });
});
