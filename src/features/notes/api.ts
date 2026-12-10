import {
  createNote,
  deleteNote,
  getNote,
  listNotes,
  updateNote,
} from "@/api/generated/sdk.gen";
import { toPage, unwrap } from "@/lib/api-client";
import type { ID, Note, NoteListItem, Page } from "@/types/api";

/** Notes per page (PRD 11.17). */
export const NOTES_PAGE_SIZE = 20;

/**
 * One page of notes, newest `createdAt` first (the API order). The items have
 * no `content` (`NoteListItem`, PRD 1.4.4).
 */
export async function fetchNotesPage(
  projectId: ID,
  page: number,
): Promise<Page<NoteListItem>> {
  const result = await listNotes({
    path: { projectId },
    query: { page, limit: NOTES_PAGE_SIZE },
  });
  return toPage(unwrap(result), "notes");
}

/** `GET /projects/:projectId/notes/:noteId`: the note with its `content`. */
export async function fetchNote(projectId: ID, noteId: ID): Promise<Note> {
  const result = await getNote({ path: { projectId, noteId } });
  return unwrap(result).note;
}

export interface CreateNoteInput {
  title: string;
  content: string;
}

/** The body is strict, and an empty body is a 422: send only changed fields. */
export type UpdateNoteInput = Partial<CreateNoteInput>;

export async function createNoteRequest(
  projectId: ID,
  input: CreateNoteInput,
): Promise<Note> {
  const result = await createNote({ path: { projectId }, body: input });
  return unwrap(result).note;
}

export async function updateNoteRequest(
  projectId: ID,
  noteId: ID,
  input: UpdateNoteInput,
): Promise<Note> {
  const result = await updateNote({ path: { projectId, noteId }, body: input });
  return unwrap(result).note;
}

export async function deleteNoteRequest(
  projectId: ID,
  noteId: ID,
): Promise<void> {
  await deleteNote({ path: { projectId, noteId } });
}
