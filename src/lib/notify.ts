type Toast = typeof import("sonner").toast;

// sonner loads on the first toast (or when `<Providers>` mounts the
// `<Toaster>` after idle), so it stays out of the first-load JS (PERF-10).
// Toasts created before the `<Toaster>` subscribes are shown once it mounts.
let sonner: Promise<Toast> | undefined;

function withToast(show: (toast: Toast) => void): void {
  sonner ??= import("sonner").then((mod) => mod.toast);
  void sonner.then(show);
}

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
  success(message: string): void {
    withToast((toast) =>
      toast.success(message, { duration: TOAST_DURATION.success }),
    );
  },
  error(message: string): void {
    withToast((toast) =>
      toast.error(message, { duration: TOAST_DURATION.error }),
    );
  },
  /** A success message with an "Undo" action. */
  undo(message: string, onUndo: () => void): void {
    withToast((toast) =>
      toast(message, {
        duration: TOAST_DURATION.undo,
        action: { label: "Undo", onClick: onUndo },
      }),
    );
  },
};
