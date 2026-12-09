"use client";

import { type RefObject, useLayoutEffect } from "react";

let supported: boolean | undefined;

function supportsFieldSizing(): boolean {
  supported ??=
    typeof CSS !== "undefined" && CSS.supports("field-sizing", "content");
  return supported;
}

/**
 * A textarea that grows with its text. CSS `field-sizing: content` does it
 * where supported (the `field-sizing-content` class); elsewhere this sets the
 * height from `scrollHeight` after each change.
 */
export function useFieldSizing(
  ref: RefObject<HTMLTextAreaElement | null>,
  value: string,
): void {
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || supportsFieldSizing()) return;
    element.style.height = "auto";
    element.style.height = `${element.scrollHeight}px`;
  }, [ref, value]);
}
