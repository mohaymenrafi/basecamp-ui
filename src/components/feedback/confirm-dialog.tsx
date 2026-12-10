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
  onConfirm,
  trigger,
  open,
  onOpenChange,
  onCloseAutoFocus,
}: ConfirmDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {trigger ? (
        <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      ) : null}
      <AlertDialogContent onCloseAutoFocus={onCloseAutoFocus}>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel autoFocus>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            {actionLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
