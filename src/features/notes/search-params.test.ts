import { describe, expect, it } from "vitest";
import { noteParam, notesSearchParams } from "./search-params";

describe("noteParam", () => {
  it("takes a 24-character hex id", () => {
    expect(noteParam.parse("6b19161ad1c3e742fadc67ba")).toBe(
      "6b19161ad1c3e742fadc67ba",
    );
  });

  it.each(["", "new", "6b19161ad1c3e742fadc67b", "zz19161ad1c3e742fadc67ba"])(
    "drops %j",
    (value) => {
      expect(noteParam.parse(value)).toBeNull();
    },
  );
});

describe("notesSearchParams.page", () => {
  it.each([
    ["3", 3],
    ["0", null],
    ["-1", null],
    ["abc", null],
  ])("parses %j as %j", (value, expected) => {
    expect(notesSearchParams.page.parse(value)).toBe(expected);
  });
});
