/** `<Page> · <Project> · Project Camp`, or `<Page> · Project Camp`. */
export function documentTitle(page: string, project?: string): string {
  return [page, project, "Project Camp"].filter(Boolean).join(" · ");
}

/**
 * Sets the document title for pages whose title depends on data (FR-SHELL-08).
 * React 19 hoists `<title>` into `<head>`. Static pages use `metadata.title`.
 */
export function DocumentTitle({
  page,
  project,
}: {
  page: string;
  project?: string;
}) {
  return <title>{documentTitle(page, project)}</title>;
}
