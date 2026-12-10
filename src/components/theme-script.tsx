import { THEME_SCRIPT } from "@/lib/theme";

/**
 * Applies the stored theme before first paint, so no frame shows the wrong
 * theme (FR-SHELL-06). It must be a plain inline `<script>` in `<head>`:
 * an inline `next/script` with `beforeInteractive` only queues the code for
 * the Next.js runtime, which runs after the first paint. React renders a
 * string child of `<script>` as-is, so this needs no `dangerouslySetInnerHTML`.
 * The text is a constant with no user input; the CSP allows inline scripts.
 */
export function ThemeScript() {
  return <script id="theme">{THEME_SCRIPT}</script>;
}
