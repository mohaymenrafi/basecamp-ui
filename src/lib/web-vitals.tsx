"use client";

import { useReportWebVitals } from "next/web-vitals";

/** Development only: logs each Web Vital with its rating (PERF-02). */
export function WebVitals() {
  useReportWebVitals((metric) => {
    console.log(
      `[web-vitals] ${metric.name} ${Math.round(metric.name === "CLS" ? metric.value * 1000 : metric.value) / (metric.name === "CLS" ? 1000 : 1)} (${metric.rating})`,
    );
  });
  return null;
}
