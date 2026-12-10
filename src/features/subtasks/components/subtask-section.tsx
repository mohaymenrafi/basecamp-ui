"use client";

import { PlusIcon } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  useDrawerTask,
  useTaskDrawer,
} from "@/features/tasks/components/task-drawer-context";
import { DRAWER_EDITING_ATTRIBUTE } from "@/features/tasks/components/task-title-field";
import { TITLE_MAX_LENGTH } from "@/features/tasks/schemas";
import { can } from "@/lib/permissions";
import type { ID } from "@/types/api";
import { type CachedSubtask, isPendingSubtask, selectSubtasks } from "../cache";
import {
  useCreateSubtask,
  useDeleteSubtask,
  useUpdateSubtask,
} from "../mutations";
import { SubtaskProgressBar } from "./subtask-progress-bar";
import {
  DELETE_BUTTON_ATTRIBUTE,
  SUBTASK_ROW_ATTRIBUTE,
  SubtaskRow,
} from "./subtask-row";

/** The ghost row of "+ Add subtask" and the open input share this box. */
const ADD_ROW = "-mx-1.5 flex h-8 items-center gap-2 rounded-md px-1.5";

/**
 * The drawer's "Subtasks done/total" section (PRD 11.11). The list comes
 * from `subtasks` in the task detail (D-19), so it mounts once the detail
 * has arrived; the board item that opens the drawer has no subtasks.
 */
export function SubtaskSection() {
  const { data: subtasks } = useDrawerTask(selectSubtasks);
  if (!subtasks) return null;
  return <SubtaskList subtasks={subtasks} />;
}

function SubtaskList({ subtasks }: { subtasks: CachedSubtask[] }) {
  const { projectId, taskId, role } = useTaskDrawer();
  const headingId = useId();
  const listRef = useRef<HTMLUListElement>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const { mutate: update } = useUpdateSubtask(projectId, taskId);
  const { mutate: remove } = useDeleteSubtask(projectId, taskId);

  const done = subtasks.filter((subtask) => subtask.isCompleted).length;
  const total = subtasks.length;

  const onToggle = useCallback(
    (subtaskId: ID, isCompleted: boolean) =>
      update({ subtaskId, patch: { isCompleted } }),
    [update],
  );
  const onRename = useCallback(
    (subtaskId: ID, title: string) => update({ subtaskId, patch: { title } }),
    [update],
  );
  const onDelete = useCallback(
    (subtask: CachedSubtask) => {
      // The row leaves at once: focus goes first to the next row's delete
      // button, the one before, or "+ Add subtask", so the keyboard does not
      // land on the panel.
      const rows = Array.from(
        listRef.current?.querySelectorAll<HTMLElement>(
          `[${SUBTASK_ROW_ATTRIBUTE}]`,
        ) ?? [],
      );
      const index = rows.findIndex((row) =>
        row.contains(document.activeElement),
      );
      if (index !== -1) {
        const neighbor = rows[index + 1] ?? rows[index - 1];
        (
          neighbor?.querySelector<HTMLElement>(
            `[${DELETE_BUTTON_ATTRIBUTE}]`,
          ) ?? addButtonRef.current
        )?.focus();
      }
      remove(subtask);
    },
    [remove],
  );

  const canUpdate = can(role, "subtask.update");
  const canDelete = can(role, "subtask.delete");
  const canCreate = can(role, "subtask.create");

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-1.5">
      <div className="flex items-center gap-2">
        <h3 id={headingId} className="text-small font-semibold text-ink">
          Subtasks{" "}
          <span className="font-normal text-ink-muted tabular-nums">
            {done}/{total}
          </span>
        </h3>
        {total > 0 ? (
          <SubtaskProgressBar done={done} total={total} className="w-16" />
        ) : null}
      </div>
      {total > 0 ? (
        <ul ref={listRef} className="flex flex-col">
          {subtasks.map((subtask) => (
            <SubtaskRow
              key={subtask.id}
              subtask={subtask}
              onToggle={onToggle}
              onRename={onRename}
              onDelete={onDelete}
              canUpdate={canUpdate}
              canDelete={canDelete}
              pending={isPendingSubtask(subtask)}
            />
          ))}
        </ul>
      ) : null}
      {canCreate ? (
        <AddSubtask
          projectId={projectId}
          taskId={taskId}
          buttonRef={addButtonRef}
        />
      ) : null}
    </section>
  );
}

/**
 * "+ Add subtask" (FR-SUB-04): opens an inline input. Enter adds the subtask
 * and keeps the input open and empty for the next one; an empty title adds
 * nothing. Escape, or leaving an empty input, closes it.
 */
function AddSubtask({
  projectId,
  taskId,
  buttonRef,
}: {
  projectId: ID;
  taskId: ID;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
}) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const refocusButton = useRef(false);
  const { mutate: create } = useCreateSubtask(projectId, taskId);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    } else if (refocusButton.current) {
      refocusButton.current = false;
      buttonRef.current?.focus();
    }
  }, [open, buttonRef]);

  const close = (refocus: boolean) => {
    refocusButton.current = refocus;
    setDraft("");
    setOpen(false);
  };

  if (!open) {
    return (
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(true)}
        className={`${ADD_ROW} text-left text-body text-ink-muted transition-colors duration-120 ease-[ease] hover:bg-fill-hover hover:text-ink`}
      >
        <PlusIcon aria-hidden="true" className="size-4 shrink-0" />
        Add subtask
      </button>
    );
  }

  return (
    <div className={ADD_ROW}>
      {/* Where the new row's checkbox will be (design system principle 3). */}
      <span
        aria-hidden="true"
        className="size-4 shrink-0 rounded-[5px] border border-dashed border-line-strong"
      />
      <Input
        ref={inputRef}
        aria-label="New subtask"
        placeholder="Subtask title"
        maxLength={TITLE_MAX_LENGTH}
        value={draft}
        {...{ [DRAWER_EDITING_ATTRIBUTE]: "" }}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            const title = draft.trim();
            if (!title) return;
            create({ title });
            setDraft("");
          } else if (event.key === "Escape") {
            close(true);
          }
        }}
        onBlur={() => {
          if (!draft.trim()) close(false);
        }}
        className="h-7 px-2 pointer-coarse:h-8"
      />
    </div>
  );
}
