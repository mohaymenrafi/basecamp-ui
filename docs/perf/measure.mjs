// Lab measurements and screenshots over the Chrome DevTools protocol.
// Usage: pnpm build && pnpm start -p 3001, seed the API, then
//        node docs/perf/measure.mjs docs/media
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OUT = process.argv[2];
const WEB = "http://localhost:3001";
const API = "http://localhost:8000/api/v1";
const PROJECT = "6b19161ad1c3e742fadc67ba";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9333;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "cdp-"));
const chrome = spawn(CHROME, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--hide-scrollbars",
  "about:blank",
]);
await sleep(2500);

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0;
const pending = new Map();
ws.addEventListener("message", (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg);
    pending.delete(msg.id);
  }
});
const send = (method, params = {}) =>
  new Promise((resolve, reject) => {
    const n = ++id;
    pending.set(n, (m) => (m.error ? reject(new Error(m.error.message)) : resolve(m.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) =>
  (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result.value;

await send("Page.enable");
await send("Network.enable");
await send("Page.addScriptToEvaluateOnNewDocument", {
  source: `
    window.__lcp = 0; window.__cls = 0; window.__events = [];
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; })
      .observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; })
      .observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver(l => { for (const e of l.getEntries()) window.__events.push({ name: e.name, duration: e.duration, id: e.interactionId }); })
      .observe({ type: "event", buffered: true, durationThreshold: 16 });
  `,
});

async function go(url, wait = 7000) {
  await send("Page.navigate", { url });
  await sleep(wait);
}

async function login() {
  await go(`${WEB}/login`, 4000);
  return evaluate(`fetch("${API}/users/login", { method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: "alice", password: "Password123!" }) }).then(r => r.status)`);
}
async function logout() {
  await evaluate(`fetch("${API}/users/logout", { method: "POST", credentials: "include" }).then(r => r.status)`);
}

async function mobileThrottle(on) {
  await send("Emulation.setCPUThrottlingRate", { rate: on ? 4 : 1 });
  await send("Network.emulateNetworkConditions", on
    ? { offline: false, latency: 150, downloadThroughput: 1_638_400 / 8, uploadThroughput: 768_000 / 8 }
    : { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await send("Emulation.setDeviceMetricsOverride", on
    ? { width: 412, height: 823, deviceScaleFactor: 1.75, mobile: true }
    : { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
}

async function measureLoad(url) {
  await send("Network.clearBrowserCache");
  await go(url, 12000);
  return evaluate(`({ lcp: Math.round(window.__lcp), cls: Math.round(window.__cls * 1000) / 1000,
    ttfb: Math.round(performance.getEntriesByType("navigation")[0].responseStart),
    js: Math.round(performance.getEntriesByType("resource").filter(r => r.initiatorType === "script")
      .reduce((s, r) => s + r.transferSize, 0) / 1024) })`);
}

async function clickCenter(selector) {
  const box = await evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  for (const type of ["mousePressed", "mouseReleased"])
    await send("Input.dispatchMouseEvent", { type, x: box.x, y: box.y, button: "left", clickCount: 1 });
}

async function measureDrawerOpen() {
  // Open a task from the board and read the slowest event of that interaction.
  await go(`${WEB}/projects/${PROJECT}/board`, 12000);
  await evaluate("window.__events = []");
  await clickCenter("[data-task-id]");
  await sleep(3000);
  const events = await evaluate("window.__events");
  const max = Math.max(0, ...events.filter((e) => e.id).map((e) => e.duration));
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await send("Input.dispatchKeyEvent", { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 });
  await sleep(1000);
  return Math.round(max);
}

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const results = {};

for (const profileName of ["mobile", "desktop"]) {
  await mobileThrottle(profileName === "mobile");
  const runs = { login: [], projects: [], board: [], drawer: [] };
  for (let i = 0; i < 3; i++) {
    await logout();
    runs.login.push(await measureLoad(`${WEB}/login`));
    await mobileThrottle(false);
    await login();
    await mobileThrottle(profileName === "mobile");
    runs.projects.push(await measureLoad(`${WEB}/projects`));
    runs.board.push(await measureLoad(`${WEB}/projects/${PROJECT}/board`));
    runs.drawer.push(await measureDrawerOpen());
  }
  const summary = {};
  for (const route of ["login", "projects", "board"]) {
    summary[route] = {
      lcp: median(runs[route].map((r) => r.lcp)),
      cls: median(runs[route].map((r) => r.cls)),
      ttfb: median(runs[route].map((r) => r.ttfb)),
      jsKB: median(runs[route].map((r) => r.js)),
      runs: runs[route],
    };
  }
  summary.drawerOpenInteraction = { median: median(runs.drawer), runs: runs.drawer };
  results[profileName] = summary;
}

// Screenshots: desktop, 2x, light and dark.
await mobileThrottle(false);
await send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
async function shot(name) {
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, name), Buffer.from(data, "base64"));
}
for (const scheme of ["light", "dark"]) {
  await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
  await go(`${WEB}/projects/${PROJECT}/board`, 5000);
  await shot(`board-${scheme}.png`);
  await clickCenter("[data-task-id]");
  await sleep(2000);
  await shot(`drawer-${scheme}.png`);
}
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
await logout();
await go(`${WEB}/login`, 4000);
await shot("login-light.png");

results.measuredAt = new Date().toISOString();
results.userAgent = await evaluate("navigator.userAgent");
writeFileSync(join(OUT, "lab.json"), JSON.stringify(results, null, 2));
console.log(JSON.stringify(results, (k, v) => (k === "runs" ? undefined : v), 2));
ws.close();
chrome.kill();
process.exit(0);
