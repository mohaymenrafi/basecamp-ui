/**
 * Light, dark or system appearance (FR-SHELL-06). The choice lives in
 * `localStorage.theme`; the `dark` class on `<html>` switches the tokens
 * (docs/design-system.md section 16). `THEME_SCRIPT` applies the stored
 * choice before first paint; this module keeps it in step afterwards.
 */

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

export const THEMES: readonly Theme[] = ["light", "dark", "system"];

const STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** The `canvas` token of each theme, for the browser chrome (`theme-color`). */
export const THEME_COLORS: Record<ResolvedTheme, string> = {
  light: "#ECEBE8",
  dark: "#141412",
};

function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark" || value === "system";
}

/** The stored choice. Blocked storage or an unknown value means System. */
export function readStoredTheme(): Theme {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return isTheme(value) ? value : "system";
  } catch {
    return "system";
  }
}

function writeStoredTheme(theme: Theme) {
  try {
    if (theme === "system") window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage is blocked: the choice lasts until the page closes.
  }
}

function systemPrefersDark(): boolean {
  return window.matchMedia(DARK_QUERY).matches;
}

export function resolveTheme(
  theme: Theme,
  prefersDark: boolean,
): ResolvedTheme {
  if (theme === "system") return prefersDark ? "dark" : "light";
  return theme;
}

/**
 * The `theme-color` content for a meta with the given `media`. A forced
 * theme sets every meta to its canvas; System gives each meta the canvas of
 * the scheme its media query names.
 */
export function themeColorFor(theme: Theme, media: string | null): string {
  if (theme !== "system") return THEME_COLORS[theme];
  return media?.includes("dark") ? THEME_COLORS.dark : THEME_COLORS.light;
}

function applyThemeColor(theme: Theme) {
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      const color = themeColorFor(theme, meta.getAttribute("media"));
      // Only on a change, so the observer in `watchTheme` does not loop.
      if (meta.content !== color) meta.content = color;
    });
}

/**
 * Sets the class, `color-scheme` and `theme-color` for `theme`. Colors do
 * not animate on a switch (design decision 4): transitions are off for one
 * frame, so nothing fades halfway.
 */
function applyTheme(theme: Theme) {
  const resolved = resolveTheme(theme, systemPrefersDark());
  const root = document.documentElement;

  const pause = document.createElement("style");
  pause.textContent = "*,*::before,*::after{transition:none!important}";
  document.head.appendChild(pause);

  root.classList.toggle("dark", resolved === "dark");
  root.style.colorScheme = resolved;
  applyThemeColor(theme);

  // Force a style recalculation with transitions off, then restore them.
  void window.getComputedStyle(root).opacity;
  window.requestAnimationFrame(() => pause.remove());
}

// ---- Store, read with useSyncExternalStore ----

let current: Theme | null = null;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function getTheme(): Theme {
  current ??= readStoredTheme();
  return current;
}

/** Server snapshot: the script, not React, sets the theme on first paint. */
export function getServerTheme(): Theme {
  return "system";
}

export function setTheme(theme: Theme) {
  current = theme;
  writeStoredTheme(theme);
  applyTheme(theme);
  emit();
}

export function subscribeTheme(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Follows the OS setting while the choice is System, and a choice made in
 * another tab. Mounted once for every page, the auth pages included.
 * Returns the cleanup.
 */
export function watchTheme(): () => void {
  const media = window.matchMedia(DARK_QUERY);
  const onSystemChange = () => {
    if (getTheme() === "system") applyTheme("system");
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && event.key !== STORAGE_KEY) return;
    current = readStoredTheme();
    applyTheme(current);
    emit();
  };

  // Next.js renders the viewport metas again on client navigation, with
  // their media-keyed colors; put a forced theme's color back.
  const metas = new MutationObserver(() => applyThemeColor(getTheme()));

  // The theme script set the class; this syncs metas added after it ran.
  applyThemeColor(getTheme());
  media.addEventListener("change", onSystemChange);
  window.addEventListener("storage", onStorage);
  metas.observe(document.head, {
    childList: true,
    subtree: true,
    attributeFilter: ["content"],
  });
  return () => {
    media.removeEventListener("change", onSystemChange);
    window.removeEventListener("storage", onStorage);
    metas.disconnect();
  };
}

/** Test helper: forget the cached choice. */
export function resetThemeForTests() {
  current = null;
  listeners.clear();
}

/**
 * Runs inline in `<head>` before first paint. Plain ES5 and self-contained:
 * it reads storage in try/catch, resolves System with `matchMedia`, and sets
 * the class, `color-scheme` and any `theme-color` metas already parsed.
 */
export const THEME_SCRIPT = `(function(){try{var t=null;try{t=localStorage.getItem(${JSON.stringify(
  STORAGE_KEY,
)})}catch(e){}if(t!=="light"&&t!=="dark")t="system";var d=t==="dark"||(t==="system"&&window.matchMedia(${JSON.stringify(
  DARK_QUERY,
)}).matches);var r=document.documentElement;r.classList.toggle("dark",d);r.style.colorScheme=d?"dark":"light";if(t!=="system"){var c=d?${JSON.stringify(
  THEME_COLORS.dark,
)}:${JSON.stringify(
  THEME_COLORS.light,
)};var m=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<m.length;i++)m[i].setAttribute("content",c)}}catch(e){}})()`;
