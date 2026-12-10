import { copyToClipboard, taskLinkFor } from "@/lib/copy-to-clipboard";
import { notify } from "@/lib/notify";

export const LINK_COPIED_MESSAGE = "Link copied.";
export const LINK_COPY_FAILED_MESSAGE =
  "The link was not copied. Copy it from the address bar.";

/** Copies a task's link and shows the toast (FR-TASK-10). */
export async function copyTaskLink(taskId: string): Promise<void> {
  const copied = await copyToClipboard(taskLinkFor(taskId));
  if (copied) notify.success(LINK_COPIED_MESSAGE);
  else notify.error(LINK_COPY_FAILED_MESSAGE);
}
