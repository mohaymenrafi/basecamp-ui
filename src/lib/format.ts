import type { UserSummary } from "@/types/api";

// Cached at module level: building `Intl` formatters is slow.
// `undefined` locale = the browser's locale (PERF-42: no date library).
const relativeFormatter = new Intl.RelativeTimeFormat(undefined, {
  numeric: "auto",
});
const dateFormatter = new Intl.DateTimeFormat(undefined, {
  dateStyle: "medium",
});

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const YEAR = 365 * DAY;

const UNITS: Array<[Intl.RelativeTimeFormatUnit, number]> = [
  ["year", YEAR],
  ["month", MONTH],
  ["week", WEEK],
  ["day", DAY],
  ["hour", HOUR],
  ["minute", MINUTE],
];

function toTime(date: string | Date): number {
  return typeof date === "string" ? Date.parse(date) : date.getTime();
}

/** "2 hours ago", "yesterday", "in 3 days". Uses the browser locale. */
export function formatRelative(
  date: string | Date,
  now: number = Date.now(),
): string {
  const diff = toTime(date) - now;
  const abs = Math.abs(diff);
  for (const [unit, size] of UNITS) {
    if (abs >= size)
      return relativeFormatter.format(Math.round(diff / size), unit);
  }
  return relativeFormatter.format(Math.round(diff / SECOND), "second");
}

/** "Nov 13, 2026" in English locales. */
export function formatDate(date: string | Date): string {
  return dateFormatter.format(toTime(date));
}

/** Up to two letters from `fullname`, or from `username` when there is no full name. */
export function initials(
  user: Pick<UserSummary, "fullname" | "username">,
): string {
  const name = user.fullname?.trim() || user.username;
  const words = name.split(/\s+/).filter(Boolean);
  const letters =
    words.length > 1
      ? [words[0], words[words.length - 1]].map((w) => [...w][0])
      : [...words[0]].slice(0, 1);
  return letters.join("").toLocaleUpperCase();
}

/** The API gives every new user this URL; it counts as "no avatar" (PRD 7.4). */
const DEFAULT_AVATAR_URL = "https://placehold.co/200x200";

/** True only for a real uploaded avatar. `avatar.localPath` is ignored. */
export function hasAvatarImage(user: Pick<UserSummary, "avatar">): boolean {
  const url = user.avatar.url?.trim();
  return Boolean(url) && url !== DEFAULT_AVATAR_URL;
}
