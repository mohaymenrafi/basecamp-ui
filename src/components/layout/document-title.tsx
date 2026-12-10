"use client";

import { useEffect } from "react";

/** `<Page> · <Project> · Project Camp`, or `<Page> · Project Camp`. */
export function documentTitle(page: string, project?: string): string {
  return [page, project, "Project Camp"].filter(Boolean).join(" · ");
}

/**
 * Sets the document title for pages whose title depends on data
 * (FR-SHELL-07). The route's `metadata.title` is the fallback until the data
 * loads, and it comes back on unmount.
 *
 * The browser uses the first `<title>` in the document. On client navigation,
 * React inserts the new route's metadata `<title>` at the start of `<head>`,
 * often after this effect has run. So this adds its own `<title>`, moves it
 * back to the front whenever another `<title>` gets ahead of it, and removes
 * it on unmount. The `<title>` elements that React owns are never changed.
 */
export function DocumentTitle({
  page,
  project,
}: {
  page: string;
  project?: string;
}) {
  useEffect(() => {
    const head = document.head;
    const title = document.createElement("title");
    title.textContent = documentTitle(page, project);

    const keepFirst = () => {
      if (head.querySelector("title") !== title) head.prepend(title);
    };
    keepFirst();

    const observer = new MutationObserver(keepFirst);
    observer.observe(head, { childList: true });
    return () => {
      observer.disconnect();
      title.remove();
    };
  }, [page, project]);
  return null;
}
