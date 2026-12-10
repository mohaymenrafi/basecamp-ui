import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getTheme,
  readStoredTheme,
  resetThemeForTests,
  resolveTheme,
  setTheme,
  THEME_COLORS,
  THEME_SCRIPT,
  themeColorFor,
  watchTheme,
} from "./theme";

type ChangeListener = (event: MediaQueryListEvent) => void;

let prefersDark = false;
let changeListeners: ChangeListener[] = [];

function mockMatchMedia() {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: prefersDark,
      media: query,
      addEventListener: (_: string, listener: ChangeListener) =>
        changeListeners.push(listener),
      removeEventListener: (_: string, listener: ChangeListener) => {
        changeListeners = changeListeners.filter((l) => l !== listener);
      },
    })),
  );
}

function setSystemDark(dark: boolean) {
  prefersDark = dark;
  changeListeners.forEach((l) => l({ matches: dark } as MediaQueryListEvent));
}

function addThemeColorMetas() {
  document.head.innerHTML = `
    <meta name="theme-color" media="(prefers-color-scheme: light)" content="${THEME_COLORS.light}">
    <meta name="theme-color" media="(prefers-color-scheme: dark)" content="${THEME_COLORS.dark}">`;
}

function metaContents() {
  return [
    ...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
  ].map((meta) => meta.content);
}

const isDark = () => document.documentElement.classList.contains("dark");

beforeEach(() => {
  prefersDark = false;
  changeListeners = [];
  mockMatchMedia();
  localStorage.clear();
  resetThemeForTests();
  document.documentElement.className = "";
  document.documentElement.style.colorScheme = "";
  addThemeColorMetas();
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("readStoredTheme", () => {
  it("defaults to system with nothing stored or an unknown value", () => {
    expect(readStoredTheme()).toBe("system");
    localStorage.setItem("theme", "sepia");
    expect(readStoredTheme()).toBe("system");
  });

  it("falls back to system when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(readStoredTheme()).toBe("system");
  });
});

describe("setTheme", () => {
  it("applies and stores a forced theme", () => {
    setTheme("dark");
    expect(isDark()).toBe(true);
    expect(document.documentElement.style.colorScheme).toBe("dark");
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(getTheme()).toBe("dark");
  });

  it("removes the stored value for system", () => {
    setTheme("dark");
    setTheme("system");
    expect(localStorage.getItem("theme")).toBeNull();
    expect(isDark()).toBe(false);
  });

  it("does not throw when storage throws", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(() => setTheme("dark")).not.toThrow();
    expect(isDark()).toBe(true);
    expect(getTheme()).toBe("dark");
  });
});

describe("system changes", () => {
  it("follows the OS while the choice is system", () => {
    const stop = watchTheme();
    setSystemDark(true);
    expect(isDark()).toBe(true);
    setSystemDark(false);
    expect(isDark()).toBe(false);
    stop();
    expect(changeListeners).toHaveLength(0);
  });

  it("ignores the OS while light or dark is forced", () => {
    const stop = watchTheme();
    setTheme("light");
    setSystemDark(true);
    expect(isDark()).toBe(false);
    stop();
  });
});

describe("theme-color", () => {
  it("forces both metas to the chosen canvas", () => {
    setTheme("dark");
    expect(metaContents()).toEqual([THEME_COLORS.dark, THEME_COLORS.dark]);
    setTheme("light");
    expect(metaContents()).toEqual([THEME_COLORS.light, THEME_COLORS.light]);
  });

  it("restores the media-keyed pair for system", () => {
    setTheme("dark");
    setTheme("system");
    expect(metaContents()).toEqual([THEME_COLORS.light, THEME_COLORS.dark]);
  });

  it("keeps a forced color when metas render again", async () => {
    const stop = watchTheme();
    setTheme("dark");
    addThemeColorMetas();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(metaContents()).toEqual([THEME_COLORS.dark, THEME_COLORS.dark]);
    stop();
  });

  it("maps media queries for system", () => {
    expect(themeColorFor("system", "(prefers-color-scheme: dark)")).toBe(
      THEME_COLORS.dark,
    );
    expect(themeColorFor("system", null)).toBe(THEME_COLORS.light);
  });
});

describe("resolveTheme", () => {
  it("resolves system from the OS preference", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
  });
});

describe("THEME_SCRIPT", () => {
  const run = () => new Function(THEME_SCRIPT)();

  it("applies a stored dark theme and forces the metas", () => {
    localStorage.setItem("theme", "dark");
    run();
    expect(isDark()).toBe(true);
    expect(metaContents()).toEqual([THEME_COLORS.dark, THEME_COLORS.dark]);
  });

  it("uses the system theme when storage throws", () => {
    prefersDark = true;
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("blocked", "SecurityError");
    });
    expect(run).not.toThrow();
    expect(isDark()).toBe(true);
    expect(metaContents()).toEqual([THEME_COLORS.light, THEME_COLORS.dark]);
  });
});
