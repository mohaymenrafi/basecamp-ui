#!/usr/bin/env node
// Asserts WCAG 2.2 AA contrast for the design-system token pairs
// (docs/design-system.md, section 4.3) in the light and dark themes.
//
// Usage: node scripts/check-contrast.mjs [path/to/globals.css]
// Reads `--token: oklch(L C H);`, `--token: var(--other);` and
// `--token: color-mix(in oklab, var(--other) N%, transparent);` from the
// `:root` and `.dark` blocks. Exits with code 1 if a pair fails or a token
// is missing.

import { readFileSync } from "node:fs";

const file = process.argv[2] ?? "src/app/globals.css";
const css = readFileSync(file, "utf8");

// Body of the first `<selector> {` block that declares custom properties.
function blockBody(selector) {
  const re = new RegExp(`(^|[\\s,}])${selector.replace(".", "\\.")}\\s*\\{`, "g");
  let match;
  while ((match = re.exec(css))) {
    let depth = 1;
    let i = re.lastIndex;
    const start = i;
    while (i < css.length && depth > 0) {
      if (css[i] === "{") depth++;
      if (css[i] === "}") depth--;
      i++;
    }
    const body = css.slice(start, i - 1);
    if (/--[\w-]+\s*:/.test(body)) return body;
  }
  return "";
}

function declarations(body) {
  const out = new Map();
  for (const [, name, value] of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) {
    out.set(name, value.trim());
  }
  return out;
}

// OKLCH to gamma-encoded sRGB in [0, 1] (Björn Ottosson's matrices).
function oklchToRgb(L, C, H) {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h);
  const b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  return linear.map((c) => {
    const v = Math.min(1, Math.max(0, c));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
  });
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// Browsers composite translucent colors over the background in sRGB.
const over = (fg, alpha, bg) => fg.map((c, i) => c * alpha + bg[i] * (1 - alpha));

function makeResolver(decls) {
  const resolve = (name, seen = new Set()) => {
    if (seen.has(name)) throw new Error(`circular token --${name}`);
    seen.add(name);
    const value = decls.get(name);
    if (!value) return null;
    let m = value.match(/^oklch\(\s*([\d.]+)%?\s+([\d.]+)\s+([\d.]+)\s*\)$/);
    if (m) {
      const L = value.includes("%") ? Number(m[1]) / 100 : Number(m[1]);
      return { rgb: oklchToRgb(L, Number(m[2]), Number(m[3])), alpha: 1 };
    }
    m = value.match(/^var\(--([\w-]+)\)$/);
    if (m) return resolve(m[1], seen);
    m = value.match(/^color-mix\(in oklab,\s*var\(--([\w-]+)\)\s+([\d.]+)%,\s*transparent\)$/);
    if (m) {
      const base = resolve(m[1], seen);
      return base && { rgb: base.rgb, alpha: Number(m[2]) / 100 };
    }
    m = value.match(/^(white|black)$/);
    if (m) return { rgb: m[1] === "white" ? [1, 1, 1] : [0, 0, 0], alpha: 1 };
    throw new Error(`cannot parse --${name}: ${value}`);
  };
  return resolve;
}

const IDENTITY = ["clay", "ochre", "moss", "lake", "dusk", "heather"];
const BACKGROUNDS = ["canvas", "lane", "surface", "raised"];

function pairs() {
  const list = [];
  for (const bg of BACKGROUNDS) {
    list.push(["ink", bg, 4.5], ["ink-muted", bg, 4.5], ["primary", bg, 4.5], ["danger", bg, 4.5]);
    list.push(["line-strong", bg, 3], ["ring", bg, 3]);
  }
  for (const bg of ["canvas", "lane", "surface"]) {
    for (const s of ["backlog", "todo", "progress", "done"]) list.push([`status-${s}`, bg, 3]);
  }
  list.push(
    ["primary-foreground", "primary", 4.5],
    ["primary-foreground", "primary-hover", 4.5],
    ["danger-foreground", "danger", 4.5],
    ["danger-foreground", "danger-hover", 4.5],
    ["primary", "primary-subtle", 4.5],
    ["danger", "danger-subtle", 4.5],
    ["ink", "caution-subtle", 4.5],
    ["canvas", "ink", 4.5], // inverse tooltip
  );
  for (const fill of ["fill-hover", "fill-selected"]) {
    for (const bg of ["lane", "surface"]) list.push(["ink-muted", `${fill}@${bg}`, 4.5]);
  }
  for (const id of IDENTITY) list.push([`id-${id}-fg`, `id-${id}-bg`, 4.5]);
  return list;
}

const rootDecls = declarations(blockBody(":root"));
const darkDecls = new Map([...rootDecls, ...declarations(blockBody(".dark"))]);
if (rootDecls.size === 0) {
  console.error(`No custom properties found in :root of ${file}`);
  process.exit(1);
}

let failures = 0;
for (const [theme, decls] of [["light", rootDecls], ["dark", darkDecls]]) {
  const resolve = makeResolver(decls);
  const color = (spec) => {
    // "token@background" means a translucent token composited over a background.
    const [name, bgName] = spec.split("@");
    const token = resolve(name);
    if (!token) return null;
    if (token.alpha === 1) return token.rgb;
    const bg = bgName ? resolve(bgName) : null;
    return bg ? over(token.rgb, token.alpha, bg.rgb) : null;
  };
  console.log(`\n${theme}`);
  for (const [fg, bg, need] of pairs()) {
    const a = color(fg);
    const b = color(bg);
    if (!a || !b) {
      failures++;
      console.log(`  MISSING  --${!a ? fg : bg} (needed for ${fg} on ${bg})`);
      continue;
    }
    const ratio = contrast(a, b);
    const ok = ratio >= need;
    if (!ok) failures++;
    console.log(`  ${ok ? "pass" : "FAIL"}  ${ratio.toFixed(2).padStart(5)}:1 (min ${need})  ${fg} on ${bg}`);
  }
}

console.log(failures ? `\n${failures} problem(s).` : "\nAll pairs pass.");
process.exit(failures ? 1 : 0);
