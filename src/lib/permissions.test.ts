import { describe, expect, it } from "vitest";
import { can } from "./permissions";

describe("can: notes", () => {
  it.each(["owner", "admin", "member"] as const)(
    "lets %s view, create and update notes",
    (role) => {
      expect(can(role, "note.view")).toBe(true);
      expect(can(role, "note.create")).toBe(true);
      expect(can(role, "note.update")).toBe(true);
    },
  );

  it("lets only owners and admins delete notes", () => {
    expect(can("owner", "note.delete")).toBe(true);
    expect(can("admin", "note.delete")).toBe(true);
    expect(can("member", "note.delete")).toBe(false);
  });

  it("allows nothing while the role is unknown", () => {
    expect(can(undefined, "note.view")).toBe(false);
  });
});
