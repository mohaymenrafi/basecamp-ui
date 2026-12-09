"use client";

import { useEffect } from "react";

/** `<Page> · <Project> · Project Camp`, or `<Page> · Project Camp`. */
export function documentTitle(page: string, project?: string): string {
  return [page, project, "Project Camp"].filter(Boolean).join(" · ");
}

/**
 * Sets the document title for pages whose title depends on data
 * (FR-SHELL-07). A rendered `<title>` would come after the route's metadata
 * `<title>` in `<head>`, and the browser uses the first one, so this sets
 * `document.title` instead. The route's `metadata.title` is the fallback
 * until the data loads, and it comes back on unmount.
 */
export function DocumentTitle({
  page,
  project,
}: {
  page: string;
  project?: string;
}) {
  useEffect(() => {
    const previous = document.title;
    document.title = documentTitle(page, project);
    return () => {
      document.title = previous;
    };
  }, [page, project]);
  return null;
}
