"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import {
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { ErrorState } from "@/components/feedback/error-state";
import { SubtaskSection } from "@/features/subtasks/components/subtask-section";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { can } from "@/lib/permissions";
import type { ID, ProjectRole } from "@/types/api";
import { removeTask } from "../cache";
import {
  DRAWER_FOCUS_FALLBACK_ATTRIBUTE,
  TASK_CARD_ATTRIBUTE,
  takeDrawerOpener,
} from "../drawer-opener";
import { TASK_MISSING_MESSAGE } from "../mutations";
import { NEW_TASK, taskParam } from "../search-params";
import { CopyTaskLinkButton } from "./copy-task-link-button";
import { DeleteTaskButton } from "./delete-task-button";
import {
  DRAWER_AUTOFOCUS_ATTRIBUTE,
  DRAWER_BODY,
  DrawerFooter,
  DrawerHeader,
} from "./drawer-layout";
import { TaskCreateForm } from "./task-create-form";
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

type TaskDrawerProps = {
  projectId: ID;
  /** The user's role in the project; the parts derive their permissions. */
  role: ProjectRole | undefined;
  /** The drawer parts: `.Create` and `.View`. */
  children: React.ReactNode;
};

interface DrawerShell {
  projectId: ID;
  role: ProjectRole | undefined;
  /** The `task` value on screen: a task id, `NEW_TASK`, or null. */
  shownId: string | null;
  /** Moves focus to the drawer panel, for example after a mode switch. */
  focusPanel: () => void;
}

const DrawerShellContext = createContext<DrawerShell | null>(null);

function useDrawerShell(): DrawerShell {
  const value = use(DrawerShellContext);
  if (!value) throw new Error("A drawer part is outside <TaskDrawer>.");
  return value;
}

/**
 * The focus target after a close: the opener, else the task's card, else the
 * fallback (a deleted task has no card).
 */
function returnFocus(taskId: string | null): void {
  const opener = takeDrawerOpener();
  if (opener?.isConnected) {
    opener.focus();
    return;
  }
  const card =
    taskId && taskId !== NEW_TASK
      ? document.querySelector<HTMLElement>(
          `[${TASK_CARD_ATTRIBUTE}="${CSS.escape(taskId)}"]`,
        )
      : null;
  (
    card ??
    document.querySelector<HTMLElement>(`[${DRAWER_FOCUS_FALLBACK_ATTRIBUTE}]`)
  )?.focus();
}

/**
 * The task drawer (PRD 11.10). `?task=<id>` opens it, so a task link can be
 * shared; closing removes the param and gives focus back to the opener
 * (FR-TASK-08, design decision 1). `?task=new` opens create mode
 * (FR-TASK-07). The board mounts it; the list view reuses it. Parts go in as
 * children (design decision 3):
 *
 * ```tsx
 * <TaskDrawer projectId={id} role={project.myRole}>
 *   <TaskDrawer.Create />
 *   <TaskDrawer.View>
 *     <TaskDrawer.Header />
 *     <TaskDrawer.Body>
 *       <TaskDrawer.Title />
 *       <TaskDrawer.Fields />
 *       <TaskDrawer.Description />
 *       <TaskDrawer.Subtasks />
 *     </TaskDrawer.Body>
 *     <TaskDrawer.Footer>
 *       <TaskDrawer.Delete />
 *     </TaskDrawer.Footer>
 *   </TaskDrawer.View>
 * </TaskDrawer>
 * ```
 */
export function TaskDrawer({ projectId, role, children }: TaskDrawerProps) {
  const [taskId, setTask] = useQueryState("task", taskParam);
  // The last task shown, so the content stays during the close animation.
  const [shownId, setShownId] = useState(taskId);
  if (taskId !== null && taskId !== shownId) setShownId(taskId);
  const panelRef = useRef<HTMLDivElement>(null);
  const focusPanel = useCallback(() => {
    // After the next paint: the new mode's content is in the DOM then.
    requestAnimationFrame(() => panelRef.current?.focus());
  }, []);

  return (
    <Sheet
      open={taskId !== null}
      onOpenChange={(open) => {
        if (!open) void setTask(null, { history: "push" });
      }}
    >
      <SheetContent
        ref={panelRef}
        side="right"
        showCloseButton={false}
        aria-describedby={undefined}
        onOpenAutoFocus={(event) => {
          // Focus the drawer itself, not the first field: opening must not
          // start an edit or pop a select. Create mode marks its title field.
          event.preventDefault();
          const panel = event.currentTarget as HTMLElement | null;
          (
            panel?.querySelector<HTMLElement>(
              `[${DRAWER_AUTOFOCUS_ATTRIBUTE}]`,
            ) ?? panel
          )?.focus();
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
        <DrawerShellContext value={{ projectId, role, shownId, focusPanel }}>
          {children}
        </DrawerShellContext>
      </SheetContent>
    </Sheet>
  );
}

/** Create mode (FR-TASK-07): shows only for `?task=new`. */
function Create() {
  const { projectId, shownId, focusPanel } = useDrawerShell();
  const [, setTask] = useQueryState("task", taskParam);
  if (shownId !== NEW_TASK) return null;

  return (
    <TaskCreateForm
      projectId={projectId}
      onCreated={(taskId) => {
        // Replace: Back from the new task closes the drawer, it does not
        // reopen an empty form (design decision 2).
        void setTask(taskId, { history: "replace" });
        focusPanel();
      }}
    />
  );
}

/** View mode: the parts of one task, for `?task=<id>`. */
function View({ children }: { children: React.ReactNode }) {
  const { projectId, role, shownId } = useDrawerShell();
  if (!shownId || shownId === NEW_TASK) return null;

  return (
    <TaskDrawerContext
      value={{
        projectId,
        taskId: shownId,
        role,
        canEdit: can(role, "task.update"),
      }}
      // Remount per task: a pending description save of the old task
      // flushes, and no field state carries over.
      key={shownId}
    >
      {children}
    </TaskDrawerContext>
  );
}

/** The view header: close on the left, "Copy link" and any extras on the right. */
function Header({ children }: { children?: React.ReactNode }) {
  return (
    <DrawerHeader>
      <CopyTaskLinkButton />
      {children}
    </DrawerHeader>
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

  return <div className={DRAWER_BODY}>{content}</div>;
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

TaskDrawer.Create = Create;
TaskDrawer.View = View;
TaskDrawer.Header = Header;
TaskDrawer.Body = Body;
TaskDrawer.Title = Title;
TaskDrawer.Fields = Fields;
TaskDrawer.Description = TaskDescriptionField;
TaskDrawer.Subtasks = SubtaskSection;
TaskDrawer.Footer = DrawerFooter;
TaskDrawer.Delete = DeleteTaskButton;
