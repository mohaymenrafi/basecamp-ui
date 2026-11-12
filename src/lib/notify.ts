import { toast } from "sonner";

/** Toast durations from PRD 17.4, in milliseconds. */
export const TOAST_DURATION = {
  success: 3000,
  error: 6000,
  undo: 5000,
} as const;

/**
 * The only way features show toasts: sonner's `<Toaster>` takes one default
 * duration, but PRD 17.4 needs three. Icons come from the `<Toaster>` config.
 */
export const notify = {
  success(message: string) {
    return toast.success(message, { duration: TOAST_DURATION.success });
  },
  error(message: string) {
    return toast.error(message, { duration: TOAST_DURATION.error });
  },
  /** A success message with an "Undo" action. */
  undo(message: string, onUndo: () => void) {
    return toast(message, {
      duration: TOAST_DURATION.undo,
      action: { label: "Undo", onClick: onUndo },
    });
  },
};
