"use client";

import dynamic from "next/dynamic";
import { useQueryState } from "nuqs";
import { useState, useSyncExternalStore } from "react";
import type { ID, ProjectRole } from "@/types/api";
import { taskParam } from "../search-params";

const loadDrawer = () => import("./task-drawer-panel");

let loading: Promise<unknown> | null = null;
let ready = false;
const listeners = new Set<() => void>();

/**
 * Starts loading the drawer code, once (PERF-23, design decision 2). Cards
 * call it on pointer enter, focus and pointer down, so the code is usually
 * there before the click that opens the drawer.
 */
export function preloadTaskDrawer(): void {
  loading ??= loadDrawer().then(() => {
    ready = true;
    for (const listener of listeners) listener();
  });
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const DynamicTaskDrawer = dynamic(
  () => loadDrawer().then((module) => module.TaskDrawerPanel),
  { ssr: false, loading: () => null },
);

/**
 * The task drawer, loaded on demand: the board's first-load JavaScript leaves
 * it out. It mounts, still closed, as soon as a preload finishes, so the
 * click only opens it, as with a static import. A click or deep link before
 * that mounts it at once. Once mounted it stays, so every close animates.
 */
export function LazyTaskDrawer(props: {
  projectId: ID;
  role: ProjectRole | undefined;
}) {
  const [taskId] = useQueryState("task", taskParam);
  const loaded = useSyncExternalStore(
    subscribe,
    () => ready,
    () => false,
  );
  const [needed, setNeeded] = useState(taskId !== null);
  if ((taskId !== null || loaded) && !needed) setNeeded(true);
  return needed ? <DynamicTaskDrawer {...props} /> : null;
}
