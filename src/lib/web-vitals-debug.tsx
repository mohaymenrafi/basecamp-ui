"use client";

import { useEffect } from "react";

const round = (value: number) => Math.round(value);

/**
 * Development only: with `?vitals=debug` in the URL, loads the attribution
 * build of `web-vitals` and logs what caused each metric (PERF-03): the LCP
 * element, the INP target with its three phases, and the largest layout
 * shift. Production builds contain none of it.
 */
export function WebVitalsDebug() {
  useEffect(() => {
    // Lets the bundler drop the import below from production builds.
    if (process.env.NODE_ENV !== "development") return;
    if (new URLSearchParams(window.location.search).get("vitals") !== "debug")
      return;

    void import("web-vitals/attribution").then(({ onCLS, onINP, onLCP }) => {
      const options = { reportAllChanges: true };
      onLCP(({ value, attribution }) => {
        console.table({
          LCP: round(value),
          element: attribution.target,
          resource: attribution.url,
          "time to first byte": round(attribution.timeToFirstByte),
          "resource load delay": round(attribution.resourceLoadDelay),
          "resource load duration": round(attribution.resourceLoadDuration),
          "element render delay": round(attribution.elementRenderDelay),
        });
      }, options);
      onINP(({ value, attribution }) => {
        console.table({
          INP: round(value),
          target: attribution.interactionTarget,
          type: attribution.interactionType,
          "input delay": round(attribution.inputDelay),
          "processing duration": round(attribution.processingDuration),
          "presentation delay": round(attribution.presentationDelay),
        });
      }, options);
      onCLS(({ value, attribution }) => {
        console.table({
          CLS: Math.round(value * 1000) / 1000,
          "largest shift target": attribution.largestShiftTarget,
          "largest shift value": attribution.largestShiftValue,
        });
      }, options);
    });
  }, []);

  return null;
}
