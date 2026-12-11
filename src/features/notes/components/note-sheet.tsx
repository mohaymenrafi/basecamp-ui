"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2Icon } from "lucide-react";
import { useQueryState } from "nuqs";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { FormError } from "@/features/auth/components/form-parts";
import {
  DRAWER_BODY,
  DrawerFooter,
  DrawerHeader,
} from "@/features/tasks/components/drawer-layout";
import { TITLE_BOX } from "@/features/tasks/components/task-title-field";
import { applyServerErrors, isApiError } from "@/lib/api-error";
import { formatDate, formatRelative } from "@/lib/format";
import { notify } from "@/lib/notify";
import { can } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { ID, ProjectRole } from "@/types/api";
import { changedNoteFields } from "../cache";
import {
  NOTE_MISSING_MESSAGE,
  useDeleteNote,
  useUpdateNote,
} from "../mutations";
import { noteDetailOptions, noteKeys, type SheetNote } from "../queries";
import {
  NOTE_TITLE_MAX_LENGTH,
  noteSchema,
  type NoteOutput,
  type NoteValues,
} from "../schemas";
import { noteParam } from "../search-params";
import { NoteContentField } from "./note-content-field";
import { NOTE_ROW_ATTRIBUTE } from "./note-list";

/** Takes focus after a close when the note's row is gone (a delete). */
export const NOTES_FOCUS_FALLBACK_ATTRIBUTE = "data-notes-focus-fallback";

type CloseHistory = "push" | "replace";

/** Focus goes back to the note's row, else to the fallback (design 6). */
function returnFocus(noteId: string | null): void {
  const row = noteId
    ? document.querySelector<HTMLElement>(
        `[${NOTE_ROW_ATTRIBUTE}="${CSS.escape(noteId)}"]`,
      )
    : null;
  (
    row ??
    document.querySelector<HTMLElement>(
      `[${NOTES_FOCUS_FALLBACK_ATTRIBUTE}] button`,
    )
  )?.focus();
}

/**
 * The note sheet (PRD 11.17): `?note=<id>` opens it, so a note link can be
 * shared. Every member edits with an explicit "Save changes"; closing with
 * unsaved changes asks first, for Escape, the close button, a click outside
 * and Back alike (design decision 4).
 */
export function NoteSheet({
  projectId,
  role,
}: {
  projectId: ID;
  role: ProjectRole | undefined;
}) {
  const [noteId, setNote] = useQueryState("note", noteParam);
  // The last note shown, so the content stays during the close animation.
  const [shownId, setShownId] = useState(noteId);
  if (noteId !== null && noteId !== shownId) setShownId(noteId);
  const [dirty, setDirty] = useState(false);
  // Set by a close the sheet asked for, so it is not taken for Back.
  const [closing, setClosing] = useState(false);
  if (noteId !== null && closing) setClosing(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Back removed `note` while the form holds edits: stay open and ask.
  const backWhileDirty =
    noteId === null && shownId !== null && dirty && !closing;
  if (backWhileDirty && !confirmOpen) setConfirmOpen(true);
  // The URL is outside React: put `note` back after the render.
  useEffect(() => {
    if (backWhileDirty && shownId) void setNote(shownId, { history: "push" });
  }, [backWhileDirty, shownId, setNote]);

  const close = (history: CloseHistory) => {
    setClosing(true);
    setDirty(false);
    void setNote(null, { history });
  };

  return (
    <>
      <Sheet
        open={noteId !== null || backWhileDirty}
        onOpenChange={(open) => {
          if (open) return;
          if (dirty) setConfirmOpen(true);
          else close("push");
        }}
      >
        <SheetContent
          side="right"
          showCloseButton={false}
          aria-describedby={undefined}
          onOpenAutoFocus={(event) => {
            // Focus the panel, not the title field: opening must not start
            // typing into the note.
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)?.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            returnFocus(shownId);
          }}
          className="outline-none"
        >
          {shownId ? (
            <NoteView
              // Remount per note: no form state carries over.
              key={shownId}
              projectId={projectId}
              noteId={shownId}
              role={role}
              onDirtyChange={setDirty}
              onClose={close}
            />
          ) : null}
        </SheetContent>
      </Sheet>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Discard your changes?"
        description="Your edits to this note are not saved."
        cancelLabel="Keep editing"
        actionLabel="Discard"
        onConfirm={() => close("push")}
      />
    </>
  );
}

function NoteView({
  projectId,
  noteId,
  role,
  onDirtyChange,
  onClose,
}: {
  projectId: ID;
  noteId: ID;
  role: ProjectRole | undefined;
  onDirtyChange: (dirty: boolean) => void;
  onClose: (history: CloseHistory) => void;
}) {
  const queryClient = useQueryClient();
  const query = useQuery(noteDetailOptions(queryClient, projectId, noteId));
  const notFound = isApiError(query.error) && query.error.status === 404;
  const handled = useRef(false);

  useEffect(() => {
    if (!notFound || handled.current) return;
    handled.current = true;
    void queryClient.invalidateQueries({ queryKey: noteKeys.lists(projectId) });
    // Replace: Back must not reopen a note that is gone.
    onClose("replace");
    notify.error(NOTE_MISSING_MESSAGE);
  }, [notFound, queryClient, projectId, onClose]);

  if (query.data) {
    return (
      <NoteForm
        projectId={projectId}
        note={query.data}
        loaded={!query.isPlaceholderData && query.data.content !== undefined}
        role={role}
        onDirtyChange={onDirtyChange}
        onClose={onClose}
      />
    );
  }

  return (
    <>
      <DrawerHeader />
      <div className={DRAWER_BODY}>
        {query.isError && !notFound ? (
          <>
            <SheetTitle className="sr-only">Note</SheetTitle>
            <ErrorState
              message={
                isApiError(query.error) ? query.error.message : undefined
              }
              onRetry={() => void query.refetch()}
              retrying={query.isFetching}
              className="py-12"
            />
          </>
        ) : (
          <div aria-busy="true" className="flex flex-col gap-5">
            <SheetTitle className="sr-only">Loading note</SheetTitle>
            <Skeleton className="h-8 w-3/4" />
            <NoteBodySkeleton />
          </div>
        )}
      </div>
    </>
  );
}

/** The meta lines and the content well, shaped like the loaded note. */
function NoteBodySkeleton() {
  return (
    <>
      <div className="flex flex-col gap-1">
        <Skeleton className="h-3.5 w-48" />
        <Skeleton className="h-3.5 w-28" />
      </div>
      <Skeleton className="h-44 w-full rounded-lg" />
    </>
  );
}

function NoteForm({
  projectId,
  note,
  loaded,
  role,
  onDirtyChange,
  onClose,
}: {
  projectId: ID;
  note: SheetNote;
  /** False while only the list item is there: no content yet. */
  loaded: boolean;
  role: ProjectRole | undefined;
  onDirtyChange: (dirty: boolean) => void;
  onClose: (history: CloseHistory) => void;
}) {
  const form = useForm<NoteValues, unknown, NoteOutput>({
    resolver: zodResolver(noteSchema),
    mode: "onTouched",
    defaultValues: { title: note.title, content: note.content ?? "" },
  });
  const { errors, isDirty } = form.formState;
  const updateNote = useUpdateNote(projectId, note.id);
  const content = note.content;

  // A newer server version replaces the form only while it holds no edits.
  useEffect(() => {
    if (!loaded || content === undefined || form.formState.isDirty) return;
    form.reset({ title: note.title, content });
  }, [loaded, note.title, content, note.updatedAt, form]);

  useEffect(() => onDirtyChange(isDirty), [isDirty, onDirtyChange]);

  const onSubmit = form.handleSubmit((values) => {
    if (content === undefined) return;
    const saved = { title: note.title, content };
    const changes = changedNoteFields(saved, values);
    // Only spaces changed: the trimmed text is what is saved already.
    if (Object.keys(changes).length === 0) {
      form.reset(saved);
      return;
    }
    updateNote.mutate(changes, {
      onSuccess: (next) =>
        form.reset({ title: next.title, content: next.content }),
      onError: (error) => applyServerErrors(form, error),
    });
  });

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <DrawerHeader />
      <div className={DRAWER_BODY}>
        <SheetTitle className="sr-only">{note.title}</SheetTitle>
        <div>
          <textarea
            {...form.register("title")}
            aria-label="Title"
            rows={1}
            readOnly={!loaded}
            maxLength={NOTE_TITLE_MAX_LENGTH}
            aria-invalid={errors.title ? true : undefined}
            aria-describedby={errors.title ? "note-title-error" : undefined}
            onKeyDown={(event) => {
              // The title is one line: Enter does not add a break.
              if (event.key === "Enter") event.preventDefault();
            }}
            className={cn(
              TITLE_BOX,
              "field-sizing-content resize-none overflow-hidden bg-transparent transition-colors duration-120 ease-[ease] hover:bg-fill-hover read-only:hover:bg-transparent focus-visible:bg-transparent focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)] focus-visible:outline-none",
              "aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]",
            )}
          />
          {errors.title ? (
            <p id="note-title-error" className="mt-1.5 text-small text-danger">
              {errors.title.message}
            </p>
          ) : null}
        </div>
        {loaded ? (
          <>
            <NoteMeta note={note} />
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="note-content">Content</Label>
              <Controller
                control={form.control}
                name="content"
                render={({ field }) => (
                  <NoteContentField
                    {...field}
                    id="note-content"
                    aria-invalid={errors.content ? true : undefined}
                    aria-describedby={
                      errors.content ? "note-content-error" : undefined
                    }
                  />
                )}
              />
              {errors.content ? (
                <p id="note-content-error" className="text-small text-danger">
                  {errors.content.message}
                </p>
              ) : null}
            </div>
            <FormError message={errors.root?.server?.message} />
          </>
        ) : (
          <NoteBodySkeleton />
        )}
      </div>
      <DrawerFooter>
        <DeleteNoteButton
          projectId={projectId}
          note={note}
          role={role}
          onDeleted={() => onClose("replace")}
        />
        <Button
          type="submit"
          size="md"
          disabled={!loaded || !isDirty}
          loading={updateNote.isPending}
        >
          Save changes
        </Button>
      </DrawerFooter>
    </form>
  );
}

function NoteMeta({ note }: { note: SheetNote }) {
  return (
    <div className="flex flex-col gap-0.5 text-small text-ink-muted">
      <p className="wrap-anywhere">
        Created by {note.createdBy.username},{" "}
        <time dateTime={note.createdAt} title={formatDate(note.createdAt)}>
          {formatRelative(note.createdAt)}
        </time>
      </p>
      <p>
        Updated{" "}
        <time dateTime={note.updatedAt} title={formatDate(note.updatedAt)}>
          {formatRelative(note.updatedAt)}
        </time>
      </p>
    </div>
  );
}

/**
 * "Delete note" (FR-NOTE-06): owners and admins only, so a member never sees
 * it. After the delete the sheet closes, and Back does not reopen the note.
 */
function DeleteNoteButton({
  projectId,
  note,
  role,
  onDeleted,
}: {
  projectId: ID;
  note: SheetNote;
  role: ProjectRole | undefined;
  onDeleted: () => void;
}) {
  const deleteNote = useDeleteNote(projectId);
  if (!can(role, "note.delete")) return null;

  return (
    <ConfirmDialog
      title={`Delete ${note.title}?`}
      description="You cannot undo this."
      actionLabel="Delete note"
      onConfirm={() =>
        deleteNote.mutate(note.id, {
          onSuccess: onDeleted,
          onError: (error) => {
            if (isApiError(error) && error.status === 404) onDeleted();
          },
        })
      }
      trigger={
        <Button
          type="button"
          variant="danger-ghost"
          size="sm"
          loading={deleteNote.isPending}
          className="mr-auto"
        >
          <Trash2Icon aria-hidden="true" data-icon="inline-start" />
          Delete note
        </Button>
      }
    />
  );
}
