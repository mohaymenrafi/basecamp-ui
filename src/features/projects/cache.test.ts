import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import type { Project } from "@/types/api";
import { mergeUpdatedProject, removeProjectQueries } from "./cache";

const cached = {
  id: "p1",
  name: "Alpha",
  description: "Old",
  myRole: "owner",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
} as Project;

describe("mergeUpdatedProject", () => {
  it("takes the new fields and keeps the cached role", () => {
    // The `PATCH` response: the project without `myRole`.
    const updated = { ...cached, name: "Alpha v2", description: "" };
    delete (updated as Partial<Project>).myRole;
    const merged = mergeUpdatedProject(cached, updated);
    expect(merged).toMatchObject({
      name: "Alpha v2",
      description: "",
      myRole: "owner",
    });
  });
});

function setUp() {
  const queryClient = new QueryClient();
  queryClient.setQueryData(["projects"], { items: [] });
  queryClient.setQueryData(["projects", "p1"], cached);
  queryClient.setQueryData(["projects", "p1", "members"], []);
  queryClient.setQueryData(["projects", "p2"], { ...cached, id: "p2" });
  const keys = () =>
    queryClient
      .getQueryCache()
      .getAll()
      .map((query) => JSON.stringify(query.queryKey))
      .sort();
  return { queryClient, keys };
}

describe("removeProjectQueries", () => {
  it("removes the project's unobserved queries at once and keeps the rest", () => {
    const { queryClient, keys } = setUp();
    removeProjectQueries(queryClient, "p1");
    expect(keys()).toEqual(['["projects","p2"]', '["projects"]']);
  });

  it("waits until an observed query has no observer", () => {
    const { queryClient, keys } = setUp();
    const observer = new QueryObserver(queryClient, {
      queryKey: ["projects", "p1"],
      enabled: false,
    });
    const unsubscribe = observer.subscribe(() => {});

    removeProjectQueries(queryClient, "p1");
    expect(keys()).toContain('["projects","p1"]');
    expect(keys()).not.toContain('["projects","p1","members"]');

    unsubscribe();
    expect(keys()).not.toContain('["projects","p1"]');
    expect(keys()).toContain('["projects","p2"]');
  });
});
