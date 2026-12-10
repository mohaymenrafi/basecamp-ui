"use client";

import { XIcon } from "lucide-react";
import { memo, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DRAWER_EDITING_ATTRIBUTE } from "@/features/tasks/components/task-title-field";
import { TITLE_MAX_LENGTH } from "@/features/tasks/schemas";
import { useFieldSizing } from "@/lib/use-field-sizing";
import { HOVER_REVEAL } from "@/lib/hover-reveal";
import { cn } from "@/lib/utils";
import type { ID } from "@/types/api";
import type { CachedSubtask } from "../cache";

/** Marks a row, so the section can move focus after a delete. */
export const SUBTASK_ROW_ATTRIBUTE = "data-subtask-row";
/** Marks a row's delete button, the focus target after a delete. */
export const DELETE_BUTTON_ATTRIBUTE = "data-subtask-delete";

/**
 * Shared by the title button and its textarea, so switching modes moves
 * nothing. The negative margin keeps the text in line with the add row.
 */
const TITLE_BOX =
  "-mx-1.5 block w-[calc(100%+0.75rem)] rounded-sm px-1.5 py-1.5 text-left text-body wrap-anywhere";

type SubtaskRowProps = {
  subtask: CachedSubtask;
  /** The callbacks are stable, so the memo holds while other rows change. */
  onToggle: (subtaskId: ID, isCompleted: boolean) => void;
  onRename: (subtaskId: ID, title: string) => void;
  onDelete: (subtask: CachedSubtask) => void;
  canUpdate: boolean;
  canDelete: boolean;
  /** A new subtask the server has not created yet: inert until it has. */
  pending: boolean;
};

/**
 * One subtask (FR-SUB-02, FR-SUB-03, FR-SUB-05, design decision 3): a
 * checkbox, a title that turns into a field on click, and a delete button
 * that shows on hover and on keyboard focus. It stays in the tab order.
 */
export const SubtaskRow = memo(function SubtaskRow({
  subtask,
  onToggle,
  onRename,
  onDelete,
  canUpdate,
  canDelete,
  pending,
}: SubtaskRowProps) {
  const { id, title, isCompleted } = subtask;
  const [editing, setEditing] = useState(false);

  return (
    <li
      {...{ [SUBTASK_ROW_ATTRIBUTE]: "" }}
      aria-busy={pending || undefined}
      className={cn(
        "group -mx-1.5 flex min-h-8 items-start gap-2 rounded-md px-1.5 [transition:background-color_120ms_ease,opacity_120ms_ease] hover:bg-fill-hover",
        pending && "opacity-60",
      )}
    >
      <span className="flex h-8 shrink-0 items-center">
        <Checkbox
          checked={isCompleted}
          disabled={!canUpdate || pending}
          aria-label={title}
          onCheckedChange={(checked) => onToggle(id, checked === true)}
        />
      </span>
      <div className="min-w-0 flex-1">
        {editing ? (
          <TitleEditor
            title={title}
            onSave={(next) => onRename(id, next)}
            onDone={() => setEditing(false)}
          />
        ) : (
          <TitleButton
            title={title}
            isCompleted={isCompleted}
            disabled={!canUpdate || pending}
            onEdit={() => setEditing(true)}
          />
        )}
      </div>
      {canDelete ? (
        <span className="flex h-8 shrink-0 items-center">
          <Button
            variant="ghost"
            size="icon-sm"
            disabled={pending}
            aria-label={`Delete subtask ${title}`}
            {...{ [DELETE_BUTTON_ATTRIBUTE]: "" }}
            onClick={() => onDelete(subtask)}
            className={cn(
              "text-ink-muted [transition:opacity_120ms_ease,background-color_120ms_ease]",
              HOVER_REVEAL,
            )}
          >
            <XIcon aria-hidden="true" />
          </Button>
        </span>
      ) : null}
    </li>
  );
});

function TitleButton({
  title,
  isCompleted,
  disabled,
  onEdit,
}: {
  title: string;
  isCompleted: boolean;
  disabled: boolean;
  onEdit: () => void;
}) {
  return (
    <button
      type="button"
      data-subtask-title=""
      disabled={disabled}
      onClick={onEdit}
      className={cn(
        TITLE_BOX,
        "focus-visible:outline-offset-[-2px] disabled:cursor-default",
        isCompleted ? "text-ink-muted line-through" : "text-ink",
      )}
    >
      <span className="sr-only">Rename </span>
      {title}
    </button>
  );
}

/**
 * The title being edited. Enter saves a trimmed title of 1 to 250
 * characters; Escape cancels and keeps the drawer open. Blur saves too. An
 * empty title is not saved: the old one comes back.
 */
function TitleEditor({
  title,
  onSave,
  onDone,
}: {
  title: string;
  onSave: (title: string) => void;
  onDone: () => void;
}) {
  const [draft, setDraft] = useState(title);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  // Set once Enter, Escape or blur ended the edit: the field may still get a
  // blur as it unmounts, and that one must not save again.
  const settled = useRef(false);
  useFieldSizing(fieldRef, draft);

  useEffect(() => {
    const field = fieldRef.current;
    field?.focus();
    field?.setSelectionRange(field.value.length, field.value.length);
  }, []);

  const finish = (save: boolean, refocus: boolean) => {
    settled.current = true;
    const next = draft.trim();
    if (save && next && next !== title) onSave(next);
    if (refocus) {
      // The row's title button takes focus once it mounts again.
      const row = fieldRef.current?.closest(`[${SUBTASK_ROW_ATTRIBUTE}]`);
      requestAnimationFrame(() =>
        row?.querySelector<HTMLElement>("[data-subtask-title]")?.focus(),
      );
    }
    onDone();
  };

  return (
    <textarea
      ref={fieldRef}
      aria-label="Subtask title"
      rows={1}
      maxLength={TITLE_MAX_LENGTH}
      value={draft}
      {...{ [DRAWER_EDITING_ATTRIBUTE]: "" }}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Enter" && !event.nativeEvent.isComposing) {
          // Enter saves; a long title wraps instead of adding a line.
          event.preventDefault();
          finish(true, true);
        } else if (event.key === "Escape") {
          finish(false, true);
        }
      }}
      onBlur={() => {
        if (!settled.current) finish(true, false);
      }}
      className={cn(
        TITLE_BOX,
        "field-sizing-content resize-none overflow-hidden bg-raised text-ink focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)] focus-visible:outline-none",
      )}
    />
  );
}
