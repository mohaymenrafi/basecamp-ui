import { describe, expect, it, vi } from "vitest";
import {
  emitEmailNotVerified,
  emitSessionEnded,
  onEmailNotVerified,
  onSessionEnded,
} from "./auth-events";

describe("auth events", () => {
  it("delivers events to subscribers until they unsubscribe", () => {
    const listener = vi.fn();
    const unsubscribe = onSessionEnded(listener);

    emitSessionEnded();
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    emitSessionEnded();
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("keeps the two signals apart", () => {
    const sessionEnded = vi.fn();
    const emailNotVerified = vi.fn();
    const offA = onSessionEnded(sessionEnded);
    const offB = onEmailNotVerified(emailNotVerified);

    emitEmailNotVerified();
    expect(emailNotVerified).toHaveBeenCalledTimes(1);
    expect(sessionEnded).not.toHaveBeenCalled();

    offA();
    offB();
  });
});
