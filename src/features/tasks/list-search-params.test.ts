import { describe, expect, it } from "vitest";
import { listSearchParams, toListQuery } from "./list-search-params";

const ME = "64b7f0c2a1b2c3d4e5f60718";

describe("list search params", () => {
  it("falls back to the defaults for invalid values", () => {
    expect(listSearchParams.status.parse("foo")).toBeNull();
    expect(listSearchParams.sort.parseServerSide("bar")).toBe("-updatedAt");
    expect(listSearchParams.page.parseServerSide("0")).toBe(1);
    expect(listSearchParams.page.parseServerSide("-2")).toBe(1);
    expect(listSearchParams.page.parseServerSide("abc")).toBe(1);
    expect(listSearchParams.assignee.parse("nobody")).toBeNull();
  });

  it("accepts valid values", () => {
    expect(listSearchParams.status.parse("in-progress")).toBe("in-progress");
    expect(listSearchParams.sort.parse("title")).toBe("title");
    expect(listSearchParams.page.parse("3")).toBe(3);
    expect(listSearchParams.assignee.parse("me")).toBe("me");
    expect(listSearchParams.assignee.parse("unassigned")).toBe("unassigned");
    expect(listSearchParams.assignee.parse(ME)).toBe(ME);
  });
});

describe("toListQuery", () => {
  const base = {
    status: null,
    assignee: null,
    sort: "-updatedAt",
    page: 1,
  } as const;

  it("always sends sort and the page size, and no empty filters", () => {
    expect(toListQuery(base, ME)).toEqual({
      page: 1,
      limit: 20,
      sort: "-updatedAt",
    });
  });

  it("sends the current user's id for Me and keeps unassigned", () => {
    expect(toListQuery({ ...base, assignee: "me" }, ME).assignedTo).toBe(ME);
    expect(
      toListQuery({ ...base, assignee: "unassigned" }, ME).assignedTo,
    ).toBe("unassigned");
  });

  it("sends the status filter", () => {
    expect(toListQuery({ ...base, status: "done", page: 2 }, ME)).toMatchObject(
      {
        status: "done",
        page: 2,
      },
    );
  });
});
