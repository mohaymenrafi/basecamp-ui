"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Field, FormError } from "@/features/auth/components/form-parts";
import { applyServerErrors } from "@/lib/api-error";
import type { ID } from "@/types/api";
import { useCreateNote } from "../mutations";
import {
  NOTE_TITLE_MAX_LENGTH,
  noteSchema,
  type NoteOutput,
  type NoteValues,
} from "../schemas";
import { NoteContentField } from "./note-content-field";

/**
 * "New note" and its dialog (FR-NOTE-03, design decision 6). The button is
 * the dialog trigger, so focus goes back to it on close. The form unmounts
 * with the content, so each open starts empty.
 */
export function NewNoteButton({ projectId }: { projectId: ID }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="md">
          <PlusIcon aria-hidden="true" data-icon="inline-start" />
          New note
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="w-[560px]">
        <NewNoteForm projectId={projectId} onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function NewNoteForm({
  projectId,
  onCreated,
}: {
  projectId: ID;
  onCreated: () => void;
}) {
  const form = useForm<NoteValues, unknown, NoteOutput>({
    resolver: zodResolver(noteSchema),
    mode: "onTouched",
    defaultValues: { title: "", content: "" },
  });
  const { errors } = form.formState;
  const createNote = useCreateNote(projectId);

  const onSubmit = form.handleSubmit((values) => {
    createNote.mutate(values, {
      onSuccess: onCreated,
      onError: (error) => applyServerErrors(form, error),
    });
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>New note</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <Field label="Title" error={errors.title?.message}>
          {(control) => (
            <Input
              {...control}
              {...form.register("title")}
              type="text"
              autoComplete="off"
              maxLength={NOTE_TITLE_MAX_LENGTH}
              autoFocus
            />
          )}
        </Field>
        <Field label="Content" error={errors.content?.message}>
          {(control) => (
            <Controller
              control={form.control}
              name="content"
              render={({ field }) => (
                <NoteContentField
                  {...control}
                  {...field}
                  className="max-h-[50dvh]"
                />
              )}
            />
          )}
        </Field>
      </div>
      <div>
        <FormError message={errors.root?.server?.message} />
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" loading={createNote.isPending}>
            Create note
          </Button>
        </DialogFooter>
      </div>
    </form>
  );
}
