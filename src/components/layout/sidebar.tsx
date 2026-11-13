"use client";

import type { LucideIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId } from "react";
import { cn } from "@/lib/utils";

/** A labelled group of sidebar rows ("Projects", "Project"). */
export function SidebarSection({
  label,
  children,
}: {
  label: string;
  children?: React.ReactNode;
}) {
  const id = useId();
  return (
    <section aria-labelledby={id}>
      {/* Sentence case, `caption`, 16 px above and 6 px below (no all-caps). */}
      <h2 id={id} className="mt-4 mb-1.5 px-2 text-caption text-ink-muted">
        {label}
      </h2>
      {children ? <ul className="flex flex-col gap-px">{children}</ul> : null}
    </section>
  );
}

interface SidebarLinkProps {
  href: Route;
  icon: LucideIcon;
  children: React.ReactNode;
  /** Active when the path starts with `href` (default: an exact match). */
  matchPrefix?: boolean;
}

/**
 * A 32 px row. The active row gets `fill-selected` and an `ink` icon only: no
 * weight change (it would move the truncation) and no pine accent bar
 * (design system 4.4). The focus ring is inset so the scroll area does not
 * clip it.
 */
export function SidebarLink({
  href,
  icon: Icon,
  children,
  matchPrefix = false,
}: SidebarLinkProps) {
  const pathname = usePathname();
  const active = matchPrefix
    ? pathname === href || pathname.startsWith(`${href}/`)
    : pathname === href;

  return (
    <li>
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex h-8 items-center gap-2.5 rounded-md px-2 text-body text-ink",
          "[transition:background-color_120ms_ease] hover:bg-fill-hover",
          "focus-visible:outline-offset-[-2px]",
          "aria-[current=page]:bg-fill-selected",
        )}
      >
        <Icon
          aria-hidden="true"
          className="size-4 shrink-0 text-ink-muted group-aria-[current=page]:text-ink"
        />
        <span className="min-w-0 truncate">{children}</span>
      </Link>
    </li>
  );
}
