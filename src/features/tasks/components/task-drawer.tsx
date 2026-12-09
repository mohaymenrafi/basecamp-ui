"use client";

import { useQueryClient } from "@tanstack/react-query";
import { XIcon } from "lucide-react";
import { useQueryState } from "nuqs";
import { useEffect, useRef, useState } from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import type { ID } from "@/types/api";
import { removeTask } from "../cache";
import { TASK_CARD_ATTRIBUTE, takeDrawerOpener } from "../drawer-opener";
import { taskParam } from "../search-params";
import { TaskDescriptionField } from "./task-description-field";
import {
  TaskDrawerContext,
  useDrawerTask,
  useTaskDrawer,
} from "./task-drawer-context";
import {
  TaskAssigneeSelect,
  TaskMeta,
  TaskStatusSelect,
} from "./task-properties";
import { DRAWER_EDITING_ATTRIBUTE, TaskTitleField } from "./task-title-field";

/** The 404 toast (FR-TASK-09). */
export const TASK_MISSING_MESSAGE = "This task does not exist or was deleted.";

type TaskDrawerProps = {
  projectId: ID;
  /** `can(role, "task.update")`. */
  canEdit: boolean;
  /** The drawer parts, in order. */
  children: React.ReactNode;
};

/** The focus target after a close: the opener, else the task's card. */
function returnFocus(taskId: ID | null): void {
  const opener = takeDrawerOpener();
  if (opener?.isConnected) {
    opener.focus();
    return;
  }
  if (!taskId) return;
  document
    .querySelector<HTMLElement>(
      `[${TASK_CARD_ATTRIBUTE}="${CSS.escape(taskId)}"]`,
    )
    ?.focus();
}

/**
 * The task drawer (PRD 11.10). `?task=<id>` opens it, so a task link can be
 * shared; closing removes the param and gives focus back to the opener
 * (FR-TASK-08, design decision 1). The board mounts it; the list view reuses
 * it. Parts go in as children (design decision 3):
 *
 * ```tsx
 * <TaskDrawer projectId={id} canEdit={canEdit}>
 *   <TaskDrawer.Header />
 *   <TaskDrawer.Body>
 *     <TaskDrawer.Title />
 *     <TaskDrawer.Fields />
 *     <TaskDrawer.Description />
 *   </TaskDrawer.Body>
 * </TaskDrawer>
 * ```
 */
export function TaskDrawer({ projectId, canEdit, children }: TaskDrawerProps) {
  const [taskId, setTask] = useQueryState("task", taskParam);
  // The last task shown, so the content stays during the close animation.
  const [shownId, setShownId] = useState(taskId);
  if (taskId !== null && taskId !== shownId) setShownId(taskId);

  return (
    <Sheet
      open={taskId !== null}
      onOpenChange={(open) => {
        if (!open) void setTask(null, { history: "push" });
      }}
    >
      <SheetContent
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          // Focus the drawer itself, not the first field: opening must not
          // start an edit or pop a select.
          event.preventDefault();
          (event.currentTarget as HTMLElement | null)?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocus(shownId);
        }}
        onEscapeKeyDown={(event) => {
          // Escape in a field being edited cancels the edit only.
          const target = event.target;
          if (
            target instanceof Element &&
            target.closest(`[${DRAWER_EDITING_ATTRIBUTE}]`)
          ) {
            event.preventDefault();
          }
        }}
        className="outline-none"
      >
        {shownId ? (
          <TaskDrawerContext
            value={{ projectId, taskId: shownId, canEdit }}
            // Remount per task: a pending description save of the old task
            // flushes, and no field state carries over.
            key={shownId}
          >
            {children}
          </TaskDrawerContext>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

/** The sticky 52 px header: close on the left, task actions on the right. */
function Header({ children }: { children?: React.ReactNode }) {
  return (
    <div className="sticky top-0 z-10 flex h-13 shrink-0 items-center justify-between gap-2 border-b border-line bg-raised px-3">
      <SheetClose asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Close"
          className="text-ink-muted hover:text-ink"
        >
          <XIcon aria-hidden="true" />
        </Button>
      </SheetClose>
      {/* Copy link (`board-card-actions`) and "more" (`task-drawer-create-delete`). */}
      <div className="flex items-center gap-1">{children}</div>
    </div>
  );
}

function hasTask(): true {
  return true;
}

/**
 * The scrolling content. It shows the task as soon as any data is there; a
 * shared link with no board data shows a skeleton until the detail arrives.
 * A 404 closes the drawer with a toast (FR-TASK-09).
 */
function Body({ children }: { children: React.ReactNode }) {
  const { projectId, taskId } = useTaskDrawer();
  const queryClient = useQueryClient();
  const [, setTask] = useQueryState("task", taskParam);
  const query = useDrawerTask(hasTask);
  const notFound = isApiError(query.error) && query.error.status === 404;
  const handled = useRef(false);

  useEffect(() => {
    if (!notFound || handled.current) return;
    handled.current = true;
    // The detail entry is not removed: the drawer still observes it while it
    // animates out, so a removal would fetch the 404 again. With no observer
    // left, it is garbage collected.
    removeTask(queryClient, projectId, taskId);
    // Replace: Back must not reopen a task that is gone.
    void setTask(null, { history: "replace" });
    notify.error(TASK_MISSING_MESSAGE);
  }, [notFound, queryClient, projectId, taskId, setTask]);

  let content: React.ReactNode;
  if (query.data) {
    content = children;
  } else if (query.isError && !notFound) {
    content = (
      <>
        <SheetTitle className="sr-only">Task</SheetTitle>
        <ErrorState
          message={isApiError(query.error) ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
          retrying={query.isFetching}
          className="py-12"
        />
      </>
    );
  } else {
    content = <BodySkeleton />;
  }

  return (
    <div className="flex min-h-0 flex-1 scrollbar-thin flex-col gap-5 overflow-y-auto overscroll-contain px-6 pt-5 pb-8">
      {content}
    </div>
  );
}

/** The title as the dialog's heading, editable in place. */
function Title() {
  return (
    <SheetTitle asChild>
      <h2>
        <TaskTitleField />
      </h2>
    </SheetTitle>
  );
}

/** Status, assignee and the meta lines. */
function Fields() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col">
        <TaskStatusSelect />
        <TaskAssigneeSelect />
      </div>
      <TaskMeta />
    </div>
  );
}

/** Shaped like the loaded drawer (PERF-30). */
function BodySkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <SheetTitle className="sr-only">Loading task</SheetTitle>
      <Skeleton className="h-8 w-3/4" />
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-7 w-56" />
        <Skeleton className="mt-1 h-4 w-40" />
      </div>
      <Skeleton className="h-32 w-full rounded-lg" />
    </div>
  );
}

TaskDrawer.Header = Header;
TaskDrawer.Body = Body;
TaskDrawer.Title = Title;
TaskDrawer.Fields = Fields;
TaskDrawer.Description = TaskDescriptionField;
