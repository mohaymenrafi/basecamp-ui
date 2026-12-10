/**
 * Topbar slots (design decision 3). Each keeps a fixed width, so a change
 * inside one never moves the others (PERF-31).
 */

/**
 * 112 px. `realtime-connection` fills it with the live status. Hidden under
 * 768 px, where the topbar has no room for it.
 */
export function StatusSlot({ children }: { children?: React.ReactNode }) {
  return (
    <div
      data-slot="status"
      className="hidden w-28 shrink-0 justify-end md:flex"
    >
      {children}
    </div>
  );
}

/** 28 px. `theme-dark-mode` fills it with the theme switch. */
export function ThemeSlot({ children }: { children?: React.ReactNode }) {
  return (
    <div data-slot="theme" className="flex w-7 shrink-0 justify-center">
      {children}
    </div>
  );
}
