"use client";

import { CircleAlertIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type InputProps = Omit<React.ComponentProps<typeof Input>, "size" | "id">;

type PasswordInputProps = InputProps & {
  /** `lg` (40 px) on the auth pages, `md` (36 px) in app forms. */
  size?: "md" | "lg";
};

interface FieldProps {
  label: string;
  /** The field error message, if any. */
  error?: string;
  /** Content at the right end of the label row, such as a link. */
  labelAside?: React.ReactNode;
  /** Renders the control. It gets the id and ARIA props to spread. */
  children: (control: {
    id: string;
    "aria-invalid": boolean | undefined;
    "aria-describedby": string | undefined;
  }) => React.ReactNode;
}

/** Label above the control and the error under it, linked by `aria-describedby` (NFR-09). */
export function Field({ label, error, labelAside, children }: FieldProps) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      {labelAside ? (
        <div className="flex items-baseline justify-between gap-3">
          <Label htmlFor={id}>{label}</Label>
          {labelAside}
        </div>
      ) : (
        <Label htmlFor={id}>{label}</Label>
      )}
      {children({
        id,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": error ? errorId : undefined,
      })}
      {error ? (
        <p
          id={errorId}
          className="flex items-start gap-1.5 text-small text-danger"
        >
          <CircleAlertIcon
            aria-hidden="true"
            className="mt-0.5 size-3.5 shrink-0"
          />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

/**
 * A password input with a show/hide toggle inside it. A pointer press on the
 * toggle keeps focus and the caret in the input.
 */
export function PasswordInput({
  className,
  ref,
  size = "lg",
  ...props
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  function setRefs(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref) ref.current = node;
  }

  function toggle() {
    const input = inputRef.current;
    const hadFocus = input !== null && document.activeElement === input;
    const start = input?.selectionStart ?? null;
    const end = input?.selectionEnd ?? null;
    // Changing `type` can reset the selection, so restore it right after.
    flushSync(() => setVisible((value) => !value));
    if (hadFocus && input && start !== null && end !== null) {
      input.setSelectionRange(start, end);
    }
  }

  return (
    <div className="relative">
      <Input
        {...props}
        ref={setRefs}
        size={size}
        type={visible ? "text" : "password"}
        className={cn("pr-10", className)}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        className={cn(
          "absolute right-1.5 text-ink-muted",
          size === "lg" ? "top-1.5" : "top-1 pointer-coarse:top-1.5",
        )}
        aria-label={visible ? "Hide password" : "Show password"}
        aria-pressed={visible}
        // Keep focus in the input when the toggle is pressed with a pointer.
        onPointerDown={(event) => event.preventDefault()}
        onClick={toggle}
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </Button>
    </div>
  );
}

interface FormErrorProps {
  message?: string;
}

/**
 * The form error row above the submit button. The live region is always in
 * the DOM so screen readers announce new messages; it takes no space when empty.
 */
export function FormError({ message }: FormErrorProps) {
  return (
    <div aria-live="polite">
      {message ? (
        <p className="mb-4 flex items-start gap-2 rounded-lg bg-danger-subtle px-3 py-2 text-small text-ink">
          <CircleAlertIcon
            aria-hidden="true"
            className="mt-px size-4 shrink-0 text-danger"
          />
          <span>{message}</span>
        </p>
      ) : null}
    </div>
  );
}
