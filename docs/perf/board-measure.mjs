// Board measurements for `board-performance-p1`, over the Chrome DevTools protocol.
// Usage: pnpm build && pnpm start -p 3001, run the API in Docker with the seed,
//        then: node docs/perf/board-measure.mjs <label>
// It creates "Perf board" (100 tasks) for alice on the local API the first time.
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const LABEL = process.argv[2] ?? "run";
const WEB = "http://localhost:3001";
const API = "http://localhost:8000/api/v1";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9334;
const RUNS = 5;
const PERF_PROJECT = "Perf board";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const profile = mkdtempSync(join(tmpdir(), "cdp-"));
const chrome = spawn(CHROME, [
  "--headless=new",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "about:blank",
]);
await sleep(2500);

const targets = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
const ws = new WebSocket(targets.find((t) => t.type === "page").webSocketDebuggerUrl);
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
  (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }))
    .result.value;
const api = (path, init = {}) =>
  evaluate(`fetch("${API}${path}", { credentials: "include",
    headers: { "Content-Type": "application/json" }, ...${JSON.stringify(init)} })
    .then(r => r.json())`);

await send("Page.enable");
await send("Network.enable");
await send("Page.addScriptToEvaluateOnNewDocument", {
  source: `window.__events = [];
    new PerformanceObserver(l => { for (const e of l.getEntries())
      window.__events.push({ duration: e.duration, id: e.interactionId }); })
      .observe({ type: "event", buffered: true, durationThreshold: 16 });`,
});

async function go(url, wait) {
  await send("Page.navigate", { url });
  await sleep(wait);
}

/** The mobile profile of `measure.mjs`: 4× CPU, 150 ms RTT, 1.6 Mbps down. */
async function throttle(on) {
  await send("Emulation.setCPUThrottlingRate", { rate: on ? 4 : 1 });
  await send(
    "Network.emulateNetworkConditions",
    on
      ? { offline: false, latency: 150, downloadThroughput: 1_638_400 / 8, uploadThroughput: 768_000 / 8 }
      : { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 },
  );
  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  });
}

await go(`${WEB}/login`, 3000);
await api("/users/login", {
  method: "POST",
  body: JSON.stringify({ username: "alice", password: "Password123!" }),
});

// The 100-task board, created once.
const list = await api("/projects?limit=100");
let projectId = list.data.projects.find((p) => p.name === PERF_PROJECT)?.id;
if (!projectId) {
  const created = await api("/projects", {
    method: "POST",
    body: JSON.stringify({ name: PERF_PROJECT, description: "100 tasks for board measurements." }),
  });
  projectId = (created.data.project ?? created.data).id;
  const statuses = ["backlog", "todo", "in-progress", "done"];
  for (let i = 1; i <= 100; i++) {
    await api(`/projects/${projectId}/tasks`, {
      method: "POST",
      body: JSON.stringify({
        title: `Perf task ${String(i).padStart(3, "0")}`,
        description: `Task ${i} of the measurement board.`,
        status: statuses[i % 4],
      }),
    });
  }
}
const BOARD = `${WEB}/projects/${projectId}/board`;

async function boxOf(selector) {
  return evaluate(`(() => { const r = document.querySelector(${JSON.stringify(selector)})
    .getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
}

async function run() {
  await send("Network.clearBrowserCache");
  await go(BOARD, 12000);
  const jsKB = await evaluate(`Math.round(performance.getEntriesByType("resource")
    .filter(r => r.initiatorType === "script").reduce((s, r) => s + r.transferSize, 0) / 1024)`);
  const card = await boxOf("[data-task-id]");
  // Hover first, as a pointer user does, then click.
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: card.x, y: card.y });
  await sleep(600);
  await evaluate("window.__events = []; window.__t0 = performance.now()");
  for (const type of ["mousePressed", "mouseReleased"])
    await send("Input.dispatchMouseEvent", { type, x: card.x, y: card.y, button: "left", clickCount: 1 });
  // Time until the drawer's title is on screen.
  const openMs = await evaluate(`new Promise(resolve => {
    const t0 = window.__t0;
    const check = () => document.querySelector('[role="dialog"] h2')
      ? resolve(Math.round(performance.now() - t0)) : requestAnimationFrame(check);
    check(); setTimeout(() => resolve(-1), 10000); })`);
  await sleep(1500);
  const events = await evaluate("window.__events");
  const interaction = Math.round(Math.max(0, ...events.filter((e) => e.id).map((e) => e.duration)));
  return { jsKB, interaction, openMs };
}

const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const results = { label: LABEL, measuredAt: new Date().toISOString() };
for (const name of ["throttled", "unthrottled"]) {
  await throttle(name === "throttled");
  const runs = [];
  for (let i = 0; i < RUNS; i++) runs.push(await run());
  results[name] = {
    jsKB: median(runs.map((r) => r.jsKB)),
    firstOpenInteraction: median(runs.map((r) => r.interaction)),
    firstOpenToTitle: median(runs.map((r) => r.openMs)),
    runs,
  };
}
console.log(JSON.stringify(results, null, 2));
ws.close();
chrome.kill();
process.exit(0);
