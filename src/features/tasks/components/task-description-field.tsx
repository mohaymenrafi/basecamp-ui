"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { notify } from "@/lib/notify";
import { useFieldSizing } from "@/lib/use-field-sizing";
import { cn } from "@/lib/utils";
import type { AutosaveStatus } from "../autosave";
import { saveTaskDescription } from "../mutations";
import type { DrawerTask } from "../queries";
import { useAutosave } from "../use-autosave";
import { useDrawerTask, useTaskDrawer } from "./task-drawer-context";

/** The API limit and the counter threshold (PRD 11.10 field limits). */
const DESCRIPTION_MAX_LENGTH = 5000;
const COUNTER_FROM = 4500;

function selectDescription(task: DrawerTask): string {
  return task.description;
}

/**
 * Mounts once the task is known, so the autosave starts from the saved text.
 */
export function TaskDescriptionField() {
  const { data: description } = useDrawerTask(selectDescription);
  if (description === undefined) return null;
  return <DescriptionEditor saved={description} />;
}

/**
 * The description (FR-TASK-04, FR-TASK-05): a plain-text well that grows with
 * the text. It saves 1 second after typing stops and on blur, and a pending
 * change is saved when the drawer closes (design decision 5). A textarea
 * shows its value as text, so HTML is never rendered.
 */
function DescriptionEditor({ saved }: { saved: string }) {
  const { projectId, taskId, canEdit } = useTaskDrawer();
  const queryClient = useQueryClient();
  const [text, setText] = useState(saved);
  // The field text for effects, without making them depend on every key.
  const textRef = useRef(saved);
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const mounted = useRef(true);
  const labelId = useId();
  const counterId = useId();
  useFieldSizing(fieldRef, text);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const save = useCallback(
    async (value: string) => {
      try {
        await saveTaskDescription(queryClient, projectId, taskId, value);
      } catch (error) {
        // The field is gone (the drawer closed): the inline status cannot
        // show, so say it in a toast.
        if (!mounted.current) {
          notify.error("The description was not saved. Try again.");
        }
        throw error;
      }
    },
    [queryClient, projectId, taskId],
  );
  const { autosave, status } = useAutosave({ initial: saved, save });

  // A newer server text (another tab, a refetch) replaces the field only
  // while the user is not editing it. `board-live-feedback` adds the notice
  // for the other case (FR-TASK-11).
  useEffect(() => {
    const editing = document.activeElement === fieldRef.current;
    if (editing || autosave.hasPending() || textRef.current === saved) return;
    autosave.reset(saved);
    textRef.current = saved;
    setText(saved);
  }, [saved, autosave]);

  const showCounter = text.length > COUNTER_FROM;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-3">
        <label
          id={labelId}
          htmlFor={`${labelId}-field`}
          className="text-small font-semibold text-ink"
        >
          Description
        </label>
        <SaveStatus status={status} onRetry={() => void autosave.retry()} />
      </div>
      <Textarea
        ref={fieldRef}
        id={`${labelId}-field`}
        value={text}
        disabled={!canEdit}
        maxLength={DESCRIPTION_MAX_LENGTH}
        aria-describedby={showCounter ? counterId : undefined}
        onChange={(event) => {
          textRef.current = event.target.value;
          setText(event.target.value);
          autosave.change(event.target.value);
        }}
        onBlur={() => void autosave.flush()}
        className="field-sizing-content min-h-32 resize-none p-3 text-body wrap-anywhere whitespace-pre-wrap"
      />
      {showCounter ? (
        <p
          id={counterId}
          className={cn(
            "self-end text-caption tabular-nums",
            text.length >= DESCRIPTION_MAX_LENGTH
              ? "text-danger"
              : "text-ink-muted",
          )}
        >
          {text.length} / {DESCRIPTION_MAX_LENGTH}
        </p>
      ) : null}
    </div>
  );
}

/**
 * "Saving…", "Saved", or "Not saved. Retry", in a fixed-width slot so the
 * row never shifts (PERF-31). Announced politely.
 */
function SaveStatus({
  status,
  onRetry,
}: {
  status: AutosaveStatus;
  onRetry: () => void;
}) {
  return (
    <div
      aria-live="polite"
      className="flex w-32 shrink-0 items-center justify-end gap-1 text-caption"
    >
      {status === "saving" ? (
        <span className="text-ink-muted">Saving…</span>
      ) : status === "saved" ? (
        <span className="text-ink-muted">Saved</span>
      ) : status === "error" ? (
        <>
          <span className="text-danger">Not saved.</span>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-sm font-semibold text-primary underline-offset-2 hover:underline"
          >
            Retry
          </button>
        </>
      ) : null}
    </div>
  );
}
