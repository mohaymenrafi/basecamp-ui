"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { createContext, use, useCallback, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormError } from "@/features/auth/components/form-parts";
import { applyServerErrors, isApiError } from "@/lib/api-error";
import { useCreateProject } from "../mutations";
import {
  PROJECT_MESSAGES,
  createProjectSchema,
  type CreateProjectOutput,
  type CreateProjectValues,
} from "../schemas";

const CreateProjectContext = createContext<(() => void) | null>(null);

/** Opens the create project dialog. Every "New project" action uses it. */
export function useOpenCreateProject(): () => void {
  const open = use(CreateProjectContext);
  if (!open) {
    throw new Error("useOpenCreateProject needs <CreateProjectProvider>.");
  }
  return open;
}

/**
 * Holds the one create project dialog for the app shell, so the page header,
 * the empty state and the sidebar open the same dialog. Radix returns focus
 * only to a `DialogTrigger`, so the provider remembers the element that opened
 * the dialog and returns focus to it on close.
 */
export function CreateProjectProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const openDialog = useCallback(() => {
    opener.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setOpen(true);
  }, []);

  return (
    <CreateProjectContext value={openDialog}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        {/* The form lives in the content, which unmounts on close, so it resets. */}
        <DialogContent
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            opener.current?.focus();
            opener.current = null;
          }}
        >
          <CreateProjectForm onCreated={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </CreateProjectContext>
  );
}

/** The "New project" button for page headers and the empty state. */
export function NewProjectButton() {
  const open = useOpenCreateProject();
  return (
    <Button onClick={open}>
      <PlusIcon data-icon="inline-start" aria-hidden="true" />
      New project
    </Button>
  );
}

function CreateProjectForm({ onCreated }: { onCreated: () => void }) {
  const form = useForm<CreateProjectValues, unknown, CreateProjectOutput>({
    resolver: zodResolver(createProjectSchema),
    mode: "onTouched",
    defaultValues: { name: "", description: "" },
  });
  const { errors } = form.formState;
  const createProject = useCreateProject();

  const onSubmit = form.handleSubmit(({ name, description }) => {
    createProject.mutate(
      { name, ...(description ? { description } : {}) },
      {
        onSuccess: onCreated,
        onError: (error) => {
          if (isApiError(error) && error.status === 409) {
            form.setError(
              "name",
              { type: "server", message: PROJECT_MESSAGES.duplicateName },
              { shouldFocus: true },
            );
            return;
          }
          applyServerErrors(form, error);
        },
      },
    );
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>New project</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <Field label="Name" error={errors.name?.message}>
          {(control) => (
            <Input
              {...control}
              {...form.register("name")}
              type="text"
              autoComplete="off"
              autoFocus
            />
          )}
        </Field>
        <Field label="Description" error={errors.description?.message}>
          {(control) => (
            <Textarea
              {...control}
              {...form.register("description")}
              rows={4}
              className="min-h-0 resize-none"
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
          <Button type="submit" loading={createProject.isPending}>
            Create project
          </Button>
        </DialogFooter>
      </div>
    </form>
  );
}
