"use client";

import { useEffectEvent, useLayoutEffect, useState } from "react";

/**
 * Cache Components keeps a page alive (hidden) after a navigation, with all
 * its state. A one-shot form, such as login, must not come back with a
 * finished submit still spinning. This runs `reset` each time the component
 * is hidden and returns a key that changes then: put it on the `<form>` so
 * its fields and their error state start fresh too.
 */
export function useResetOnHide(reset: () => void): number {
  const [key, setKey] = useState(0);
  const onHide = useEffectEvent(() => {
    reset();
    setKey((value) => value + 1);
  });
  useLayoutEffect(() => () => onHide(), []);
  return key;
}
