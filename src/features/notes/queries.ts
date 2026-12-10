import {
  keepPreviousData,
  type QueryClient,
  queryOptions,
} from "@tanstack/react-query";
import { projectKeys } from "@/features/projects/queries";
import type { ID, Note, NoteListItem, Page } from "@/types/api";
import { fetchNote, fetchNotesPage } from "./api";

/** Note query keys (PRD 14.2), under the project key. */
export const noteKeys = {
  all: (projectId: ID) => [...projectKeys.detail(projectId), "notes"] as const,
  /** Every list page, whatever its params. */
  lists: (projectId: ID) => [...noteKeys.all(projectId), "list"] as const,
  list: (projectId: ID, params: { page: number }) =>
    [...noteKeys.lists(projectId), params] as const,
  detail: (projectId: ID, noteId: ID) =>
    [...noteKeys.all(projectId), noteId] as const,
};

/** One list page. The old rows stay while the next page loads (FR-LIST-03). */
export function notesListOptions(projectId: ID, page: number) {
  return queryOptions({
    queryKey: noteKeys.list(projectId, { page }),
    queryFn: () => fetchNotesPage(projectId, page),
    placeholderData: keepPreviousData,
  });
}

/**
 * What the sheet reads: the full note, or the list item until it arrives.
 * The list item has no `content` (design decision 1).
 */
export type SheetNote = NoteListItem & Partial<Pick<Note, "content">>;

/** The note from a loaded list page, if one holds it. */
export function findListNote(
  queryClient: QueryClient,
  projectId: ID,
  noteId: ID,
): NoteListItem | undefined {
  for (const [, page] of queryClient.getQueriesData<Page<NoteListItem>>({
    queryKey: noteKeys.lists(projectId),
  })) {
    const item = page?.items.find((note) => note.id === noteId);
    if (item) return item;
  }
  return undefined;
}

/**
 * One note for the sheet. The list item is placeholder data, so the title
 * shows at once and the content waits for the request (design decision 1).
 */
export function noteDetailOptions(
  queryClient: QueryClient,
  projectId: ID,
  noteId: ID,
) {
  return queryOptions<SheetNote>({
    queryKey: noteKeys.detail(projectId, noteId),
    queryFn: () => fetchNote(projectId, noteId),
    placeholderData: () => findListNote(queryClient, projectId, noteId),
  });
}
