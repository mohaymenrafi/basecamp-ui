import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import type { Note, NoteListItem, Page } from "@/types/api";
import { changedNoteFields, writeSavedNote } from "./cache";
import { findListNote, noteKeys } from "./queries";

const user = { id: "u1", username: "alice", avatar: {} };

function listItem(id: string, title: string): NoteListItem {
  return {
    id,
    projectId: "p1",
    title,
    createdBy: user,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  };
}

function page(items: NoteListItem[]): Page<NoteListItem> {
  return {
    items,
    pagination: {
      page: 1,
      limit: 20,
      total: items.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

describe("changedNoteFields", () => {
  const saved = { title: "Plan", content: "Ship it" };

  it("sends nothing when nothing changed", () => {
    expect(changedNoteFields(saved, { ...saved })).toEqual({});
  });

  it("sends only the changed field", () => {
    expect(
      changedNoteFields(saved, { ...saved, content: "Ship it now" }),
    ).toEqual({ content: "Ship it now" });
    expect(changedNoteFields(saved, { ...saved, title: "Plan B" })).toEqual({
      title: "Plan B",
    });
  });
});

describe("writeSavedNote", () => {
  it("updates the detail and the row in each cached page, without content", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      noteKeys.list("p1", { page: 1 }),
      page([listItem("n1", "Old"), listItem("n2", "Other")]),
    );
    queryClient.setQueryData(
      noteKeys.list("p1", { page: 2 }),
      page([listItem("n3", "Far")]),
    );
    const saved: Note = {
      ...listItem("n1", "New"),
      content: "Body",
      updatedAt: "2026-12-11T00:00:00.000Z",
    };

    writeSavedNote(queryClient, "p1", saved);

    expect(queryClient.getQueryData(noteKeys.detail("p1", "n1"))).toEqual(
      saved,
    );
    const first = queryClient.getQueryData<Page<NoteListItem>>(
      noteKeys.list("p1", { page: 1 }),
    );
    expect(first?.items.map((item) => item.title)).toEqual(["New", "Other"]);
    expect(first?.items[0]).not.toHaveProperty("content");
    expect(first?.items[0]?.updatedAt).toBe("2026-12-11T00:00:00.000Z");
    expect(
      queryClient.getQueryData<Page<NoteListItem>>(
        noteKeys.list("p1", { page: 2 }),
      )?.items[0]?.title,
    ).toBe("Far");
  });
});

describe("findListNote", () => {
  it("finds a note on any cached page of the project", () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(
      noteKeys.list("p1", { page: 2 }),
      page([listItem("n3", "Far")]),
    );
    expect(findListNote(queryClient, "p1", "n3")?.title).toBe("Far");
    expect(findListNote(queryClient, "p1", "n9")).toBeUndefined();
    expect(findListNote(queryClient, "p2", "n3")).toBeUndefined();
  });
});
