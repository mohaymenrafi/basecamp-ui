export type AutosaveStatus = "idle" | "saving" | "saved" | "error";

export interface Autosave {
  /** The user changed the text: save it after the pause. */
  change(value: string): void;
  /** Save now if the text differs from the saved one (blur, close). */
  flush(): Promise<void>;
  /** Send the latest text again after a failure. */
  retry(): Promise<void>;
  /** The server text changed and nothing local is pending: adopt it. */
  reset(value: string): void;
  /** True while local text is not saved yet. */
  hasPending(): boolean;
  getStatus(): AutosaveStatus;
  subscribe(listener: () => void): () => void;
  /** Clears the timer. Does not save: call `flush` first. */
  dispose(): void;
}

interface AutosaveOptions {
  /** The text that is already saved. */
  initial: string;
  save: (value: string) => Promise<void>;
  /** The pause after the last change, in milliseconds (FR-TASK-04). */
  delay?: number;
}

/**
 * Description autosave (design decision 5). It saves after a 1 second pause
 * and on `flush`. One save runs at a time; text typed during a save is sent
 * when that save ends, so the last text always reaches the server. A failure
 * keeps the text and waits for `retry` or the next change.
 */
export function createAutosave({
  initial,
  save,
  delay = 1000,
}: AutosaveOptions): Autosave {
  let latest = initial;
  let saved = initial;
  let status: AutosaveStatus = "idle";
  let timer: ReturnType<typeof setTimeout> | undefined;
  let inFlight: Promise<void> | undefined;
  const listeners = new Set<() => void>();

  const setStatus = (next: AutosaveStatus) => {
    if (next === status) return;
    status = next;
    for (const listener of listeners) listener();
  };

  const clearTimer = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };

  const run = async (): Promise<void> => {
    clearTimer();
    if (inFlight) {
      // Wait for the running save, then send what changed since.
      await inFlight;
      return run();
    }
    if (latest === saved) return;
    const value = latest;
    setStatus("saving");
    inFlight = save(value);
    try {
      await inFlight;
      saved = value;
      inFlight = undefined;
      if (latest === saved) {
        setStatus("saved");
      } else {
        // Typed during the save: keep the debounce going, or save now if it
        // already ran out.
        if (timer === undefined) return run();
      }
    } catch {
      inFlight = undefined;
      setStatus("error");
    }
  };

  return {
    change(value) {
      latest = value;
      clearTimer();
      if (latest === saved) return;
      timer = setTimeout(() => void run(), delay);
    },
    flush: run,
    retry: run,
    reset(value) {
      clearTimer();
      latest = saved = value;
      setStatus("idle");
    },
    hasPending: () => latest !== saved || inFlight !== undefined,
    getStatus: () => status,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    dispose: clearTimer,
  };
}
