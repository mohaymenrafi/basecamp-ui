"use client";

import { CircleAlertIcon } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFieldSizing } from "@/lib/use-field-sizing";
import { cn } from "@/lib/utils";
import type { DrawerTask } from "../queries";
import { TASK_SAVE_ERROR, useUpdateTask } from "../mutations";
import { useDrawerTask, useTaskDrawer } from "./task-drawer-context";

/** The API title limit (PRD 11.10 field limits). */
const TITLE_MAX_LENGTH = 250;

/**
 * Marks an element whose Escape cancels an edit: the drawer ignores that
 * Escape and stays open (design decision 4).
 */
export const DRAWER_EDITING_ATTRIBUTE = "data-drawer-editing";

/**
 * Shared by the button and the textarea, so switching modes moves nothing
 * (design decision 4). The negative margin keeps the text on the content edge.
 */
const TITLE_BOX =
  "-mx-1.5 block w-[calc(100%+0.75rem)] rounded-md px-1.5 py-1 text-left text-title font-semibold text-ink wrap-anywhere";

function selectTitle(task: DrawerTask): string {
  return task.title;
}

function validate(title: string): string | null {
  if (!title) return "Enter a title.";
  if (title.length > TITLE_MAX_LENGTH) return "Use 250 characters or fewer.";
  return null;
}

/**
 * The task title (FR-TASK-01). A button at rest; click or Enter turns it into
 * a textarea of the same size. Enter or blur saves `title` only, optimistic;
 * Escape restores the old title and keeps the drawer open.
 */
export function TaskTitleField() {
  const { projectId, taskId, canEdit } = useTaskDrawer();
  const { data: title = "" } = useDrawerTask(selectTitle);
  const updateTask = useUpdateTask(projectId);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const refocusButton = useRef(false);
  // Set once Enter, Escape or blur ended the edit: the textarea may still get
  // a blur as it unmounts, and that one must not save again.
  const settled = useRef(false);
  const errorId = useId();
  useFieldSizing(fieldRef, draft);

  useEffect(() => {
    if (editing) {
      const field = fieldRef.current;
      field?.focus();
      field?.setSelectionRange(field.value.length, field.value.length);
    } else if (refocusButton.current) {
      refocusButton.current = false;
      buttonRef.current?.focus();
    }
  }, [editing]);

  const begin = () => {
    settled.current = false;
    setDraft(title);
    setError(null);
    setEditing(true);
  };

  const finish = (refocus: boolean) => {
    settled.current = true;
    refocusButton.current = refocus;
    setError(null);
    setEditing(false);
  };

  /** Saves a valid, changed title. Returns false when it is not valid. */
  const commit = (): boolean => {
    const next = draft.trim();
    const problem = validate(next);
    if (problem) {
      setError(problem);
      return false;
    }
    if (next !== title) {
      updateTask.mutate({
        taskId,
        patch: { title: next },
        errorMessage: TASK_SAVE_ERROR,
      });
    }
    return true;
  };

  if (!editing) {
    return (
      <button
        ref={buttonRef}
        type="button"
        disabled={!canEdit}
        onClick={begin}
        className={cn(
          TITLE_BOX,
          "transition-colors duration-120 ease-[ease] enabled:hover:bg-fill-hover disabled:cursor-default",
        )}
      >
        {title}
      </button>
    );
  }

  return (
    <div>
      <textarea
        ref={fieldRef}
        aria-label="Title"
        rows={1}
        maxLength={TITLE_MAX_LENGTH}
        value={draft}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        {...{ [DRAWER_EDITING_ATTRIBUTE]: "" }}
        onChange={(event) => {
          setDraft(event.target.value);
          if (error) setError(null);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing) {
            // Enter saves; a long title wraps instead of adding a line.
            event.preventDefault();
            if (commit()) finish(true);
          } else if (event.key === "Escape") {
            finish(true);
          }
        }}
        onBlur={() => {
          if (settled.current) return;
          // An invalid title on blur goes back to the saved one.
          commit();
          finish(false);
        }}
        className={cn(
          TITLE_BOX,
          "field-sizing-content resize-none overflow-hidden bg-transparent focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)] focus-visible:outline-none",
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
