/**
 * Copies text and says whether it worked. Uses the Clipboard API (secure
 * contexts: HTTPS and localhost) and falls back to `execCommand("copy")`.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.append(area);
      area.select();
      const copied = document.execCommand("copy");
      area.remove();
      return copied;
    } catch {
      return false;
    }
  }
}

/** The current view's URL with `?task=<id>`: board or list stays as it is. */
export function taskLinkFor(taskId: string): string {
  return `${window.location.origin}${window.location.pathname}?task=${taskId}`;
}
