// Captures the landing page screenshots (landing-page, design decision 3):
// the board, the task drawer and the members page, light and dark, at
// 1280 × 800 and 2x, saved as WebP in src/features/landing/media/.
//
// Usage: pnpm build && pnpm start -p 3001, seed the API (`pnpm seed:docker`
// in ../basecamp-api), then: node scripts/capture-landing.mjs
import { spawn } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";

// sharp ships with Next.js; resolve it from there instead of adding a dependency.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve("next/package.json"))("sharp");

const OUT = "src/features/landing/media";
const WEB = "http://localhost:3001";
const API = "http://localhost:8000/api/v1";
const PROJECT_NAME = "Website Redesign"; // Each seed run gives it a new id.
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const PORT = 9334;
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
    pending.set(n, (m) =>
      m.error ? reject(new Error(m.error.message)) : resolve(m.result),
    );
    ws.send(JSON.stringify({ id: n, method, params }));
  });
const evaluate = async (expression) =>
  (
    await send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    })
  ).result.value;

async function go(url, wait = 5000) {
  await send("Page.navigate", { url });
  await sleep(wait);
}

async function clickCard(title) {
  const box = await evaluate(`(() => {
    const card = [...document.querySelectorAll("[data-task-id]")]
      .find((el) => el.textContent.includes(${JSON.stringify(title)}));
    const r = card.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  })()`);
  for (const type of ["mousePressed", "mouseReleased"])
    await send("Input.dispatchMouseEvent", {
      type,
      x: box.x,
      y: box.y,
      button: "left",
      clickCount: 1,
    });
}

// Projects that are not in the seed (the perf scripts create "Perf board")
// would show in the sidebar; hide their rows so the captures match a fresh seed.
const hideExtraProjects = `for (const a of document.querySelectorAll("nav a"))
  if (a.textContent.trim() === "Perf board") a.closest("li")?.remove() ?? a.remove();`;

// Picks a card up and holds it over a lane, so the capture shows the lift,
// the dashed origin slot and the target lane tint (design system 12.1).
let drop = { x: 0, y: 0 };
async function dragCard(title, laneLabel) {
  const pos = await evaluate(`(() => {
    const card = [...document.querySelectorAll("[data-task-id]")]
      .find((el) => el.textContent.includes(${JSON.stringify(title)}));
    const lane = document.querySelector(${JSON.stringify(`section[aria-label="${laneLabel}"]`)});
    const c = card.getBoundingClientRect();
    const l = lane.getBoundingClientRect();
    return { from: { x: c.x + c.width / 2, y: c.y + 30 }, to: { x: l.x + l.width / 2, y: l.y + 220 } };
  })()`);
  const { from, to } = pos;
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: from.x, y: from.y });
  await send("Input.dispatchMouseEvent", { type: "mousePressed", x: from.x, y: from.y, button: "left", clickCount: 1 });
  for (let i = 1; i <= 20; i++) {
    const x = from.x + ((to.x - from.x) * i) / 20;
    const y = from.y + ((to.y - from.y) * i) / 20;
    await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y, button: "left", buttons: 1 });
    await sleep(30);
  }
  await sleep(600);
  drop = to;
}

async function shot(name) {
  await evaluate(hideExtraProjects);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  await sharp(Buffer.from(data, "base64"))
    .webp({ quality: 88 })
    .toFile(join(OUT, `${name}.webp`));
  console.log(`saved ${name}.webp`);
}

await send("Page.enable");
await send("Emulation.setDeviceMetricsOverride", {
  width: 1280,
  height: 800,
  deviceScaleFactor: 2,
  mobile: false,
});

await go(`${WEB}/login`, 3000);
const status = await evaluate(`fetch("${API}/users/login", {
  method: "POST", credentials: "include",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ username: "alice", password: "Password123!" }),
}).then((r) => r.status)`);
if (status !== 200) throw new Error(`Login failed: ${status}`);
const PROJECT = await evaluate(`fetch("${API}/projects?limit=100", {
  credentials: "include",
}).then((r) => r.json())
  .then((r) => r.data.projects.find((p) => p.name === "${PROJECT_NAME}")?.id)`);
if (!PROJECT) throw new Error(`Project not found: ${PROJECT_NAME}`);

for (const scheme of ["light", "dark"]) {
  await send("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-color-scheme", value: scheme }],
  });
  await go(`${WEB}/projects/${PROJECT}/board`);
  // Move the pointer off the page so no hover state shows.
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 799 });
  await shot(`board-${scheme}`);
  await dragCard("Write launch announcement", "To do");
  await shot(`drag-${scheme}`);
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: drop.x, y: drop.y, button: "left" });
  // Put the card back where the seed has it.
  await sleep(1500);
  await dragCard("Write launch announcement", "Backlog");
  await send("Input.dispatchMouseEvent", { type: "mouseReleased", x: drop.x, y: drop.y, button: "left" });
  await sleep(1500);
  // The seed task with an assignee and finished subtasks shows the most.
  await clickCard("Design homepage mockup");
  await sleep(2000);
  await shot(`drawer-${scheme}`);
  await go(`${WEB}/projects/${PROJECT}/members`);
  await send("Input.dispatchMouseEvent", { type: "mouseMoved", x: 0, y: 799 });
  await shot(`members-${scheme}`);
}

ws.close();
chrome.kill();
process.exit(0);
