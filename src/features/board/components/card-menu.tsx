"use client";

import {
  ArrowRightLeftIcon,
  LinkIcon,
  MoreHorizontalIcon,
  Trash2Icon,
} from "lucide-react";
import { useQueryState } from "nuqs";
import { useRef, useState } from "react";
import { Blaze } from "@/components/blaze";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useProjectRole } from "@/features/projects/use-project-role";
import { copyTaskLink } from "@/features/tasks/copy-task-link";
import {
  DRAWER_FOCUS_FALLBACK_ATTRIBUTE,
  TASK_CARD_ATTRIBUTE,
} from "@/features/tasks/drawer-opener";
import { useDeleteTask, useUpdateTask } from "@/features/tasks/mutations";
import { taskParam } from "@/features/tasks/search-params";
import { can } from "@/lib/permissions";
import { cn } from "@/lib/utils";
import type { ID, TaskListItem } from "@/types/api";
import { BOARD_STATUSES, STATUS_LABEL } from "../columns";

const CARD_MENU_ATTRIBUTE = "data-card-menu";

/**
 * Pointer and key events from the menu, its portaled content and the confirm
 * dialog bubble through the React tree to the card, whose drag sensors
 * listen there. They stop here, so the menu never starts a drag.
 */
function stop(event: React.SyntheticEvent) {
  event.stopPropagation();
}

/**
 * The card's "more" menu (FR-BOARD-11, design decisions 1, 2 and 4): "Move
 * to" another status, "Copy link", and "Delete" with permission. A 28 px
 * ghost button in the card's top right corner; on fine pointers it shows on
 * hover and focus only (opacity, so it stays in the tab order).
 */
export function CardMenu({
  task,
  projectId,
}: {
  task: TaskListItem;
  projectId: ID;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <span
      className="absolute top-1.5 right-1.5 z-1"
      onPointerDown={stop}
      onMouseDown={stop}
      onTouchStart={stop}
      onKeyDown={stop}
      onClick={stop}
    >
      <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
        <DropdownMenuTrigger asChild>
          <Button
            ref={trigger}
            {...{ [CARD_MENU_ATTRIBUTE]: "" }}
            variant="ghost"
            size="icon-sm"
            aria-label={`More actions for ${task.title}`}
            className={cn(
              "text-ink-muted hover:text-ink data-[state=open]:bg-fill-selected data-[state=open]:text-ink",
              "pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100 pointer-fine:data-[state=open]:opacity-100",
              "[transition:opacity_120ms_ease,background-color_120ms_ease,color_120ms_ease]",
            )}
          >
            <MoreHorizontalIcon aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          onCloseAutoFocus={(event) => {
            // After "Move to" the card remounts in its new column, so the
            // trigger is gone: focus the moved card's menu button instead.
            if (trigger.current?.isConnected) return;
            event.preventDefault();
            requestAnimationFrame(() => focusCardMenu(task.id));
          }}
        >
          {/* Mounted only while open, so the card memo stays cheap. */}
          {menuOpen ? (
            <CardMenuItems
              task={task}
              projectId={projectId}
              onDelete={() => setConfirmOpen(true)}
            />
          ) : null}
        </DropdownMenuContent>
      </DropdownMenu>
      {confirmOpen ? (
        <DeleteTaskDialog
          task={task}
          projectId={projectId}
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          trigger={trigger}
        />
      ) : null}
    </span>
  );
}

/** Focuses the "more" button of the card for `taskId`, wherever it is now. */
function focusCardMenu(taskId: ID) {
  document
    .querySelector(`a[${TASK_CARD_ATTRIBUTE}="${taskId}"]`)
    ?.parentElement?.parentElement?.querySelector<HTMLElement>(
      `[${CARD_MENU_ATTRIBUTE}]`,
    )
    ?.focus();
}

function CardMenuItems({
  task,
  projectId,
  onDelete,
}: {
  task: TaskListItem;
  projectId: ID;
  onDelete: () => void;
}) {
  const role = useProjectRole(projectId);
  const updateTask = useUpdateTask(projectId);
  const others = BOARD_STATUSES.filter((status) => status !== task.status);

  return (
    <>
      {can(role, "task.update") ? (
        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <ArrowRightLeftIcon aria-hidden="true" />
            Move to
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {others.map((status) => (
              <DropdownMenuItem
                key={status}
                // The same optimistic update as a drag, with its error copy
                // and no success toast (PRD 17.4).
                onSelect={() =>
                  updateTask.mutate({ taskId: task.id, patch: { status } })
                }
              >
                <Blaze status={status} size="sm" />
                {STATUS_LABEL[status]}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      ) : null}
      <DropdownMenuItem onSelect={() => void copyTaskLink(task.id)}>
        <LinkIcon aria-hidden="true" />
        Copy link
      </DropdownMenuItem>
      {can(role, "task.delete") ? (
        <>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={onDelete}>
            <Trash2Icon aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </>
      ) : null}
    </>
  );
}

/** The drawer's confirm dialog, opened from the card (FR-TASK-06). */
function DeleteTaskDialog({
  task,
  projectId,
  open,
  onOpenChange,
  trigger,
}: {
  task: TaskListItem;
  projectId: ID;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  trigger: React.RefObject<HTMLButtonElement | null>;
}) {
  const deleteTask = useDeleteTask(projectId);
  const [openTaskId, setTask] = useQueryState("task", taskParam);

  return (
    <ConfirmDialog
      title="Delete this task?"
      description="This deletes the task and its subtasks. You cannot undo this."
      actionLabel="Delete task"
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={() =>
        // The hook drops the card from the cache on success, which unmounts
        // this dialog first, and `mutate` callbacks skip unmounted callers.
        // The promise from `mutateAsync` still settles; the hook shows errors.
        deleteTask.mutateAsync(task.id).then(
          () => {
            if (openTaskId === task.id)
              void setTask(null, { history: "replace" });
            // The dialog's focus scope lets focus fall to the page as it
            // unmounts, so focus "New task" after that.
            requestAnimationFrame(() =>
              document
                .querySelector<HTMLElement>(
                  `[${DRAWER_FOCUS_FALLBACK_ATTRIBUTE}]`,
                )
                ?.focus(),
            );
          },
          () => {},
        )
      }
      onCloseAutoFocus={(event) => {
        // The dialog opened from a menu item that is gone now: focus the
        // card's "more" button, or "New task" after a delete.
        event.preventDefault();
        const target = trigger.current?.isConnected
          ? trigger.current
          : document.querySelector<HTMLElement>(
              `[${DRAWER_FOCUS_FALLBACK_ATTRIBUTE}]`,
            );
        target?.focus();
      }}
    />
  );
}
