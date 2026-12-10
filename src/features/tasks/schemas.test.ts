import { describe, expect, it } from "vitest";
import { createTaskSchema, TASK_MESSAGES } from "./schemas";

const valid = {
  title: "Deploy API",
  status: "backlog",
  assignedTo: null,
  description: "",
} as const;

function firstMessage(input: unknown): string | undefined {
  const result = createTaskSchema.safeParse(input);
  return result.success ? undefined : result.error.issues[0]?.message;
}

describe("createTaskSchema", () => {
  it("trims the title", () => {
    expect(
      createTaskSchema.parse({ ...valid, title: "  Deploy  " }).title,
    ).toBe("Deploy");
  });

  it("needs a title that is not only spaces", () => {
    expect(firstMessage({ ...valid, title: "   " })).toBe(
      TASK_MESSAGES.titleRequired,
    );
  });

  it("takes 250 title characters and refuses 251", () => {
    expect(firstMessage({ ...valid, title: "a".repeat(250) })).toBeUndefined();
    expect(firstMessage({ ...valid, title: "a".repeat(251) })).toBe(
      TASK_MESSAGES.titleTooLong,
    );
  });

  it("takes 5000 description characters and refuses 5001", () => {
    expect(
      firstMessage({ ...valid, description: "a".repeat(5000) }),
    ).toBeUndefined();
    expect(firstMessage({ ...valid, description: "a".repeat(5001) })).toBe(
      TASK_MESSAGES.descriptionTooLong,
    );
  });

  it("refuses a status the API does not know", () => {
    expect(firstMessage({ ...valid, status: "blocked" })).toBeDefined();
  });
});
