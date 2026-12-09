"use client";

import type { LucideIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isValidElement, useId, useRef, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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

const ROW = cn(
  "group flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-body text-ink",
  "[transition:background-color_120ms_ease,box-shadow_120ms_ease] hover:bg-fill-hover",
  "focus-visible:outline-offset-[-2px]",
);

interface SidebarLinkProps {
  href: Route;
  /** A Lucide icon, or a node for the 16 px leading slot (a project lamp). */
  icon: LucideIcon | React.ReactElement;
  /** Plain text, so it can show in a tooltip when it is cut off. */
  children: string;
  /**
   * Active when the path starts with `href` (`true`) or with the given path
   * (a project row links to the board but is active on every project page).
   * Default: an exact match.
   */
  matchPrefix?: boolean | string;
}

/**
 * A 32 px row. The active row gets `fill-selected` and an `ink` icon only: no
 * weight change (it would move the truncation) and no accent bar
 * (design system 4.4). The focus ring is inset so the scroll area does not
 * clip it. Render it inside a `TooltipProvider`.
 */
export function SidebarLink({
  href,
  icon: Icon,
  children,
  matchPrefix = false,
}: SidebarLinkProps) {
  const pathname = usePathname();
  const prefix = typeof matchPrefix === "string" ? matchPrefix : href;
  const active = matchPrefix
    ? pathname === prefix || pathname.startsWith(`${prefix}/`)
    : pathname === href;

  // The tooltip opens only when the label is cut off (design decision 4).
  const labelRef = useRef<HTMLSpanElement>(null);
  const [tooltipOpen, setTooltipOpen] = useState(false);
  function onTooltipChange(open: boolean) {
    const label = labelRef.current;
    setTooltipOpen(open && !!label && label.scrollWidth > label.clientWidth);
  }

  return (
    <li>
      <Tooltip open={tooltipOpen} onOpenChange={onTooltipChange}>
        <TooltipTrigger asChild>
          <Link
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              ROW,
              "aria-[current=page]:bg-raised aria-[current=page]:shadow-key",
            )}
          >
            {isValidElement(Icon) ? (
              <span
                aria-hidden="true"
                className="flex size-4 shrink-0 items-center justify-center"
              >
                {Icon}
              </span>
            ) : (
              <Icon
                aria-hidden="true"
                className="size-4 shrink-0 text-ink-muted group-aria-[current=page]:text-ink"
              />
            )}
            <span ref={labelRef} className="min-w-0 truncate">
              {children}
            </span>
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right" className="wrap-anywhere">
          {children}
        </TooltipContent>
      </Tooltip>
    </li>
  );
}

/** A sidebar row that runs an action, such as "New project": muted text. */
export function SidebarAction({
  icon: Icon,
  onClick,
  children,
}: {
  icon: LucideIcon;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className={cn(ROW, "text-ink-muted hover:text-ink")}
      >
        <Icon aria-hidden="true" className="size-4 shrink-0" />
        <span className="min-w-0 truncate">{children}</span>
      </button>
    </li>
  );
}
