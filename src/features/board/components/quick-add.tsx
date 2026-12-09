"use client";

import { PlusIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCreateTask } from "@/features/tasks/mutations";
import { cn } from "@/lib/utils";
import type { ID, TaskStatus } from "@/types/api";
import { TASK_CARD_CLASS } from "./task-card";

/** The API title limit (PRD 13.5). */
const TITLE_MAX_LENGTH = 250;

type QuickAddProps = {
  projectId: ID;
  status: TaskStatus;
};

/**
 * "+ Add task" at the bottom of a lane (FR-BOARD-06, design decision 5). It
 * opens a card-shaped title input. Enter creates a task with the lane's
 * status and keeps the input open and empty; Escape closes it.
 */
export function QuickAdd({ projectId, status }: QuickAddProps) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const refocusButton = useRef(false);

  useEffect(() => {
    if (open || !refocusButton.current) return;
    refocusButton.current = false;
    buttonRef.current?.focus();
  }, [open]);

  if (open) {
    return (
      <QuickAddForm
        projectId={projectId}
        status={status}
        onClose={(refocus) => {
          // A blur from the removed input must not undo an Escape.
          refocusButton.current ||= refocus;
          setOpen(false);
        }}
      />
    );
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => setOpen(true)}
      className="flex h-8 w-full items-center gap-1.5 rounded-lg px-2 text-small text-ink-muted transition-colors duration-120 ease-[ease] hover:text-ink"
    >
      <PlusIcon aria-hidden="true" className="size-3.5" />
      Add task
    </button>
  );
}

type QuickAddFormProps = QuickAddProps & {
  /** `refocus`: put the focus back on "+ Add task" (after Escape). */
  onClose: (refocus: boolean) => void;
};

/**
 * Uncontrolled, so typing does not re-render the column (design decision 4).
 */
function QuickAddForm({ projectId, status, onClose }: QuickAddFormProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const createTask = useCreateTask(projectId);

  const submit = () => {
    const input = inputRef.current;
    if (!input) return;
    const title = input.value.trim();
    if (!title) return;
    createTask.mutate({ title, status });
    input.value = "";
    // New tasks show at the top of the lane. Jump there, with no smooth
    // scroll: the action came from the keyboard.
    input
      .closest("section")
      ?.querySelector<HTMLElement>("[data-lane-list]")
      ?.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className={cn(
        "flex border border-line-strong bg-surface has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
        TASK_CARD_CLASS,
      )}
    >
      <input
        ref={inputRef}
        // The user just asked for the input.
        autoFocus
        aria-label="Task title"
        placeholder="Task title"
        autoComplete="off"
        maxLength={TITLE_MAX_LENGTH}
        enterKeyHint="enter"
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          event.preventDefault();
          onClose(true);
        }}
        onBlur={(event) => {
          // An empty input closes when the user leaves it.
          if (!event.currentTarget.value.trim()) onClose(false);
        }}
        className="h-fit w-full bg-transparent text-body text-ink outline-none placeholder:text-ink-muted focus-visible:outline-none"
      />
    </form>
  );
}
