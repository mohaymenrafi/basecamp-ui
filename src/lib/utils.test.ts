import { describe, expect, it } from "vitest";
import { cn } from "./utils";

describe("cn", () => {
  it("keeps a design-system text size next to a text color", () => {
    expect(cn("text-title text-ink")).toBe("text-title text-ink");
    expect(cn("text-body whitespace-nowrap text-ink")).toBe(
      "text-body whitespace-nowrap text-ink",
    );
  });

  it("lets a later text size win over an earlier one", () => {
    expect(cn("text-body", "text-caption")).toBe("text-caption");
  });
});
