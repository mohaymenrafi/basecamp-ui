import type { QueryClient } from "@tanstack/react-query";
import type { ID, Note, NoteListItem, Page } from "@/types/api";
import type { UpdateNoteInput } from "./api";
import { noteKeys } from "./queries";

/**
 * The fields of `next` that differ from the saved note, already trimmed by
 * the schema. The update body is strict and an empty body is a 422, so only
 * these are sent (design decision 2).
 */
export function changedNoteFields(
  saved: Pick<Note, "title" | "content">,
  next: Pick<Note, "title" | "content">,
): UpdateNoteInput {
  const changes: UpdateNoteInput = {};
  if (next.title !== saved.title) changes.title = next.title;
  if (next.content !== saved.content) changes.content = next.content;
  return changes;
}

/** The list item part of a note: the list API sends no `content`. */
function toListItem({
  id,
  projectId,
  title,
  createdBy,
  createdAt,
  updatedAt,
}: Note): NoteListItem {
  return { id, projectId, title, createdBy, createdAt, updatedAt };
}

/**
 * A saved note in the detail cache and in every cached list page that holds
 * it. The list order is by `createdAt`, so the row keeps its place.
 */
export function writeSavedNote(
  queryClient: QueryClient,
  projectId: ID,
  note: Note,
): void {
  queryClient.setQueryData<Note>(noteKeys.detail(projectId, note.id), note);
  queryClient.setQueriesData<Page<NoteListItem>>(
    { queryKey: noteKeys.lists(projectId) },
    (page) =>
      page?.items.some((item) => item.id === note.id)
        ? {
            ...page,
            items: page.items.map((item) =>
              item.id === note.id ? toListItem(note) : item,
            ),
          }
        : page,
  );
}
