"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { CircleAlertIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import {
  Controller,
  type UseFormReturn,
  useForm,
  useWatch,
} from "react-hook-form";
import { Button } from "@/components/ui/button";
import { SheetClose, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { FormError } from "@/features/auth/components/form-parts";
import { memberKeys } from "@/features/members/queries";
import { applyServerErrors, isApiError } from "@/lib/api-error";
import { showMutationError } from "@/lib/query-client";
import { useFieldSizing } from "@/lib/use-field-sizing";
import { cn } from "@/lib/utils";
import type { ID, UserSummary } from "@/types/api";
import { useCreateTaskWithDetails } from "../mutations";
import {
  type CreateTaskOutput,
  type CreateTaskValues,
  createTaskSchema,
  DESCRIPTION_MAX_LENGTH,
  TITLE_MAX_LENGTH,
} from "../schemas";
import {
  DRAWER_AUTOFOCUS_ATTRIBUTE,
  DRAWER_BODY,
  DrawerFooter,
  DrawerHeader,
} from "./drawer-layout";
import {
  DESCRIPTION_FIELD,
  DescriptionCounter,
  showDescriptionCounter,
} from "./task-description-field";
import { AssigneePicker, StatusPicker } from "./task-properties";
import { TITLE_BOX } from "./task-title-field";

const DEFAULT_VALUES: CreateTaskValues = {
  title: "",
  status: "backlog",
  assignedTo: null,
  description: "",
};

/**
 * Field errors go on their fields; a message with no field (for example an
 * assignee who left the project) goes in the form error area, and the members
 * refetch so the Assignee options are current. Network, 403, 429 and 5xx
 * follow the global rules (task-create spec, "Create errors").
 */
function applyCreateTaskError(
  queryClient: QueryClient,
  projectId: ID,
  form: UseFormReturn<CreateTaskValues, unknown, CreateTaskOutput>,
  error: unknown,
): void {
  const status = isApiError(error) ? error.status : 0;
  if (status === 0 || status === 403 || status === 429 || status >= 500) {
    showMutationError(queryClient, error, projectId);
    return;
  }
  applyServerErrors(form, error);
  void queryClient.invalidateQueries({ queryKey: memberKeys.list(projectId) });
}

/**
 * Create mode (FR-TASK-07, design decisions 2 and 4). It looks like view mode:
 * the same title box, property rows and description well, but as form fields
 * with no autosave. "Create task" sends one `POST`; on success the drawer
 * switches to the new task.
 */
export function TaskCreateForm({
  projectId,
  onCreated,
}: {
  projectId: ID;
  onCreated: (taskId: ID) => void;
}) {
  const queryClient = useQueryClient();
  const form = useForm<CreateTaskValues, unknown, CreateTaskOutput>({
    resolver: zodResolver(createTaskSchema),
    mode: "onTouched",
    defaultValues: DEFAULT_VALUES,
  });
  const { errors } = form.formState;
  const createTask = useCreateTaskWithDetails(projectId);
  // The picker shows a user; the form holds only the id.
  const [assignee, setAssignee] = useState<UserSummary | null>(null);
  const titleErrorId = useId();
  const descriptionId = useId();
  const counterId = useId();
  const descriptionErrorId = useId();

  const onSubmit = form.handleSubmit(
    ({ title, status, assignedTo, description }) => {
      createTask.mutate(
        {
          title,
          status,
          assignedTo,
          ...(description.trim() ? { description } : {}),
        },
        {
          onSuccess: (task) => onCreated(task.id),
          onError: (error) =>
            applyCreateTaskError(queryClient, projectId, form, error),
        },
      );
    },
  );

  return (
    <form
      noValidate
      onSubmit={onSubmit}
      className="flex min-h-0 flex-1 flex-col"
    >
      <DrawerHeader
        heading={
          <SheetTitle className="text-heading font-semibold text-ink">
            New task
          </SheetTitle>
        }
      />
      <div className={DRAWER_BODY}>
        <TitleInput form={form} errorId={titleErrorId} />
        <div className="flex flex-col">
          <Controller
            control={form.control}
            name="status"
            render={({ field }) => (
              <StatusPicker value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            control={form.control}
            name="assignedTo"
            render={({ field }) => (
              <AssigneePicker
                projectId={projectId}
                value={assignee}
                onChange={(next) => {
                  setAssignee(next);
                  field.onChange(next?.id ?? null);
                }}
              />
            )}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={descriptionId}
            className="text-small font-semibold text-ink"
          >
            Description
          </label>
          <DescriptionInput
            form={form}
            id={descriptionId}
            counterId={counterId}
            errorId={descriptionErrorId}
          />
        </div>
        <FormError message={errors.root?.server?.message} />
      </div>
      <DrawerFooter>
        <SheetClose asChild>
          <Button type="button" variant="ghost">
            Cancel
          </Button>
        </SheetClose>
        <Button type="submit" loading={createTask.isPending}>
          Create task
        </Button>
      </DrawerFooter>
    </form>
  );
}

type CreateForm = UseFormReturn<CreateTaskValues, unknown, CreateTaskOutput>;

/** The view-mode title box as a required field, focused on open. */
function TitleInput({ form, errorId }: { form: CreateForm; errorId: string }) {
  const { ref, ...field } = form.register("title");
  const fieldRef = useRef<HTMLTextAreaElement | null>(null);
  const title = useWatch({ control: form.control, name: "title" });
  const error = form.formState.errors.title?.message;
  useFieldSizing(fieldRef, title);

  return (
    <div>
      <textarea
        {...field}
        ref={(node) => {
          fieldRef.current = node;
          ref(node);
        }}
        aria-label="Title"
        placeholder="Task title"
        rows={1}
        maxLength={TITLE_MAX_LENGTH}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...{ [DRAWER_AUTOFOCUS_ATTRIBUTE]: "" }}
        onKeyDown={(event) => {
          // Enter creates the task; a long title wraps instead.
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
        className={cn(
          TITLE_BOX,
          "field-sizing-content resize-none overflow-hidden bg-transparent placeholder:text-ink-faint focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)] focus-visible:outline-none",
          "aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]",
        )}
      />
      {error ? (
        <p
          id={errorId}
          className="mt-1.5 flex items-center gap-1.5 text-small text-danger"
        >
          <CircleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** The view-mode description well, with the counter after 4500 characters. */
function DescriptionInput({
  form,
  id,
  counterId,
  errorId,
}: {
  form: CreateForm;
  id: string;
  counterId: string;
  errorId: string;
}) {
  const { ref, ...field } = form.register("description");
  const fieldRef = useRef<HTMLTextAreaElement | null>(null);
  const description = useWatch({ control: form.control, name: "description" });
  const error = form.formState.errors.description?.message;
  const showCounter = showDescriptionCounter(description);
  useFieldSizing(fieldRef, description);

  const describedBy =
    [showCounter ? counterId : null, error ? errorId : null]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <>
      <Textarea
        {...field}
        ref={(node) => {
          fieldRef.current = node;
          ref(node);
        }}
        id={id}
        maxLength={DESCRIPTION_MAX_LENGTH}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={DESCRIPTION_FIELD}
      />
      {showCounter ? (
        <DescriptionCounter id={counterId} length={description.length} />
      ) : null}
      {error ? (
        <p
          id={errorId}
          className="flex items-center gap-1.5 text-small text-danger"
        >
          <CircleAlertIcon aria-hidden="true" className="size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </>
  );
}
