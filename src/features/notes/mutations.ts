"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "@/lib/notify";
import type { ID } from "@/types/api";
import {
  type CreateNoteInput,
  createNoteRequest,
  deleteNoteRequest,
  updateNoteRequest,
  type UpdateNoteInput,
} from "./api";
import { writeSavedNote } from "./cache";
import { noteKeys } from "./queries";

/** Toasts (PRD 11.17). */
export const NOTE_CREATED_MESSAGE = "Note created.";
export const NOTE_SAVED_MESSAGE = "Note saved.";
export const NOTE_DELETED_MESSAGE = "Note deleted.";
export const NOTE_MISSING_MESSAGE = "This note does not exist or was deleted.";

/**
 * Create a note (FR-NOTE-03). Not optimistic (PRD 14.3): the list refetches,
 * and the new note is the first row of page 1. The dialog shows every error.
 */
export function useCreateNote(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateNoteInput) => createNoteRequest(projectId, input),
    meta: { handlesErrors: true, projectId },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: noteKeys.lists(projectId),
      });
      notify.success(NOTE_CREATED_MESSAGE);
    },
  });
}

/**
 * Save a note (FR-NOTE-04, design decision 2). The response goes into the
 * detail and the cached list rows, then the list refetches for `updatedAt`.
 * The sheet shows every error.
 */
export function useUpdateNote(projectId: ID, noteId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateNoteInput) =>
      updateNoteRequest(projectId, noteId, input),
    meta: { handlesErrors: true, projectId },
    onSuccess: (note) => {
      writeSavedNote(queryClient, projectId, note);
      void queryClient.invalidateQueries({
        queryKey: noteKeys.lists(projectId),
      });
      notify.success(NOTE_SAVED_MESSAGE);
    },
  });
}

/**
 * Delete a note (FR-NOTE-06). A 403 goes to the global handler, which shows
 * the permission copy and refetches the role (PRD 12.1 rule 4).
 */
export function useDeleteNote(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (noteId: ID) => deleteNoteRequest(projectId, noteId),
    meta: { projectId },
    onSuccess: () => {
      // The detail entry is not removed: the sheet still observes it while it
      // animates out, so a removal would fetch the 404 and show the missing
      // note toast. With no observer left, it is garbage collected.
      void queryClient.invalidateQueries({
        queryKey: noteKeys.lists(projectId),
      });
      notify.success(NOTE_DELETED_MESSAGE);
    },
  });
}
