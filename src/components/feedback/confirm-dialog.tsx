"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type ConfirmDialogProps = {
  title: string;
  /** The consequence sentence. */
  description: React.ReactNode;
  /** The red button's label, a verb, for example "Delete task". */
  actionLabel: string;
  /** The safe button's label. Defaults to "Cancel". */
  cancelLabel?: string;
  onConfirm: () => void;
  /** The control that opens the dialog. Omit it to control `open` yourself. */
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /**
   * Runs before focus returns to the trigger. Call `preventDefault()` and
   * focus another element when the confirmed action removed the trigger.
   */
  onCloseAutoFocus?: (event: Event) => void;
  /** Extra content under the description, for example a typed confirmation. */
  children?: React.ReactNode;
  /** Keeps the red button disabled, for example until the typed text matches. */
  actionDisabled?: boolean;
  /**
   * The element that takes focus on open instead of Cancel. Only for a dialog
   * whose action stays disabled until the user types, so Enter cannot confirm.
   */
  initialFocus?: React.RefObject<HTMLElement | null>;
};

/**
 * The confirm step for destructive actions (PRD 17.2, NFR-08). Focus starts on
 * Cancel, so Enter right after opening cancels; Escape closes; focus returns to
 * the trigger.
 */
export function ConfirmDialog({
  title,
  description,
  actionLabel,
  cancelLabel = "Cancel",
  onConfirm,
  trigger,
  open,
  onOpenChange,
  onCloseAutoFocus,
  children,
  actionDisabled,
  initialFocus,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger ? (
        <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      ) : null}
      <AlertDialogContent
        onCloseAutoFocus={onCloseAutoFocus}
        onOpenAutoFocus={(event) => {
          if (!initialFocus) return;
          event.preventDefault();
          initialFocus.current?.focus();
        }}
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        {children}
        <AlertDialogFooter>
          <AlertDialogCancel autoFocus={!initialFocus}>
            {cancelLabel}
          </AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={actionDisabled}>
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
