"use client";

import { useId, useRef } from "react";
import { Textarea } from "@/components/ui/textarea";
import { useFieldSizing } from "@/lib/use-field-sizing";
import { cn } from "@/lib/utils";
import { NOTE_CONTENT_MAX_LENGTH, NOTE_COUNTER_FROM } from "../schemas";

type TextareaProps = React.ComponentProps<typeof Textarea>;

/**
 * The note content well (design decision 6): 8 rows that grow with the text,
 * plain text with its line breaks (FR-NOTE-05), and a "4512 / 5000" counter
 * after 4500 that turns red at the limit. A textarea shows its value as text,
 * so HTML never renders.
 */
export function NoteContentField({
  value,
  className,
  ref,
  "aria-describedby": describedBy,
  ...props
}: Omit<TextareaProps, "value"> & { value: string }) {
  const counterId = useId();
  const innerRef = useRef<HTMLTextAreaElement | null>(null);
  useFieldSizing(innerRef, value);
  const showCounter = value.length > NOTE_COUNTER_FROM;

  return (
    <>
      <Textarea
        {...props}
        ref={(element) => {
          innerRef.current = element;
          if (typeof ref === "function") ref(element);
          else if (ref) ref.current = element;
        }}
        value={value}
        rows={8}
        maxLength={NOTE_CONTENT_MAX_LENGTH}
        aria-describedby={
          [describedBy, showCounter ? counterId : undefined]
            .filter(Boolean)
            .join(" ") || undefined
        }
        className={cn(
          "field-sizing-content min-h-44 resize-none p-3 text-body wrap-anywhere whitespace-pre-wrap",
          className,
        )}
      />
      {showCounter ? (
        <p
          id={counterId}
          className={cn(
            "self-end text-caption tabular-nums",
            value.length >= NOTE_CONTENT_MAX_LENGTH
              ? "text-danger"
              : "text-ink-muted",
          )}
        >
          {value.length} / {NOTE_CONTENT_MAX_LENGTH}
        </p>
      ) : null}
    </>
  );
}
