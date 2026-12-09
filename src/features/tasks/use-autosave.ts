"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { type Autosave, type AutosaveStatus, createAutosave } from "./autosave";

interface UseAutosaveOptions {
  /** The saved text when the field mounts. */
  initial: string;
  /**
   * Read once, on mount. The field remounts per task (the drawer keys it),
   * so the task it saves to never changes under it.
   */
  save: (value: string) => Promise<void>;
}

/**
 * React wrapper for `createAutosave` (design decision 5). Only the field that
 * uses it re-renders on a status change. A pending change is saved when the
 * field unmounts, so closing the drawer never loses text.
 */
export function useAutosave({ initial, save }: UseAutosaveOptions): {
  autosave: Autosave;
  status: AutosaveStatus;
} {
  const [autosave] = useState(() => createAutosave({ initial, save }));
  const status = useSyncExternalStore(
    autosave.subscribe,
    autosave.getStatus,
    autosave.getStatus,
  );

  useEffect(
    () => () => {
      void autosave.flush();
      autosave.dispose();
    },
    [autosave],
  );

  return { autosave, status };
}
