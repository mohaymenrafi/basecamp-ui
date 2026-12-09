import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createAutosave } from "./autosave";

/** A save the test resolves or rejects by hand. */
function deferredSave() {
  const calls: Array<{
    value: string;
    resolve: () => void;
    reject: (error: Error) => void;
  }> = [];
  const save = vi.fn(
    (value: string) =>
      new Promise<void>((resolve, reject) => {
        calls.push({ value, resolve, reject });
      }),
  );
  return { save, calls };
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("createAutosave", () => {
  it("saves once, 1 second after the last change", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const autosave = createAutosave({ initial: "", save });

    autosave.change("h");
    await vi.advanceTimersByTimeAsync(500);
    autosave.change("hi");
    await vi.advanceTimersByTimeAsync(999);
    expect(save).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenCalledWith("hi");
    expect(autosave.getStatus()).toBe("saved");
    expect(autosave.hasPending()).toBe(false);
  });

  it("shows saving while the request runs", async () => {
    const { save, calls } = deferredSave();
    const autosave = createAutosave({ initial: "", save });

    autosave.change("hi");
    await vi.advanceTimersByTimeAsync(1000);
    expect(autosave.getStatus()).toBe("saving");

    calls[0].resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(autosave.getStatus()).toBe("saved");
  });

  it("does not save text that equals the saved text", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const autosave = createAutosave({ initial: "same", save });

    autosave.change("other");
    autosave.change("same");
    await vi.advanceTimersByTimeAsync(2000);
    await autosave.flush();
    expect(save).not.toHaveBeenCalled();
    expect(autosave.getStatus()).toBe("idle");
  });

  it("flush saves at once and cancels the timer", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const autosave = createAutosave({ initial: "", save });

    autosave.change("closing");
    await autosave.flush();
    expect(save).toHaveBeenCalledWith("closing");

    await vi.advanceTimersByTimeAsync(2000);
    expect(save).toHaveBeenCalledTimes(1);
  });

  it("keeps the text on failure and Retry sends the latest text", async () => {
    const save = vi
      .fn()
      .mockRejectedValueOnce(new Error("500"))
      .mockResolvedValue(undefined);
    const autosave = createAutosave({ initial: "", save });

    autosave.change("first");
    await vi.advanceTimersByTimeAsync(1000);
    expect(autosave.getStatus()).toBe("error");
    expect(autosave.hasPending()).toBe(true);

    // Typing after the failure is part of what Retry sends.
    autosave.change("first and more");
    await autosave.retry();
    expect(save).toHaveBeenLastCalledWith("first and more");
    expect(autosave.getStatus()).toBe("saved");
  });

  it("sends text typed during a save after that save ends", async () => {
    const { save, calls } = deferredSave();
    const autosave = createAutosave({ initial: "", save });

    autosave.change("a");
    await vi.advanceTimersByTimeAsync(1000);
    expect(calls).toHaveLength(1);

    autosave.change("ab");
    // A flush (blur) while the first save is still running.
    const flushed = autosave.flush();
    calls[0].resolve();
    await vi.advanceTimersByTimeAsync(0);
    expect(calls).toHaveLength(2);
    expect(calls[1].value).toBe("ab");

    calls[1].resolve();
    await flushed;
    expect(autosave.getStatus()).toBe("saved");
    expect(save).toHaveBeenCalledTimes(2);
  });

  it("notifies listeners on status changes", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const autosave = createAutosave({ initial: "", save });
    const listener = vi.fn();
    autosave.subscribe(listener);

    autosave.change("x");
    await vi.advanceTimersByTimeAsync(1000);
    // idle → saving → saved
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it("reset adopts server text and drops nothing pending", async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const autosave = createAutosave({ initial: "old", save });

    autosave.reset("from server");
    expect(autosave.hasPending()).toBe(false);
    autosave.change("from server");
    await vi.advanceTimersByTimeAsync(1000);
    expect(save).not.toHaveBeenCalled();
  });
});
