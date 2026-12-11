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
      {/* The 64 px rail (768 to 1023 px) has no room for headings. */}
      <h2
        id={id}
        className="mt-4 mb-1.5 px-2 text-caption text-ink-muted md:max-lg:sr-only"
      >
        {label}
      </h2>
      {children ? <ul className="flex flex-col gap-px">{children}</ul> : null}
    </section>
  );
}

const ROW = cn(
  "group flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-body text-ink pointer-coarse:h-10",
  "[transition:background-color_120ms_ease,box-shadow_120ms_ease] hover:bg-fill-hover",
  "focus-visible:outline-offset-[-2px]",
  // The rail: a centered 40 px icon key, the label only for screen readers.
  "md:max-lg:h-10 md:max-lg:justify-center md:max-lg:px-0",
);

/** The row label. In the rail it is visually hidden. */
const LABEL = "min-w-0 truncate md:max-lg:sr-only";

/**
 * A tooltip that opens only when the label is cut off (design decision 4).
 * In the rail the label is `sr-only` (1 px wide), so it always counts as cut
 * off and every icon gets its tooltip.
 */
function useLabelTooltip() {
  const labelRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  function onOpenChange(next: boolean) {
    const label = labelRef.current;
    setOpen(next && !!label && label.scrollWidth > label.clientWidth);
  }
  return { labelRef, open, onOpenChange };
}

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
  /** Runs on pointer enter and focus, for example to prefetch the page's data. */
  onIntent?: () => void;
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
  onIntent,
}: SidebarLinkProps) {
  const pathname = usePathname();
  const prefix = typeof matchPrefix === "string" ? matchPrefix : href;
  const active = matchPrefix
    ? pathname === prefix || pathname.startsWith(`${prefix}/`)
    : pathname === href;

  const { labelRef, open, onOpenChange } = useLabelTooltip();

  return (
    <li>
      <Tooltip open={open} onOpenChange={onOpenChange}>
        <TooltipTrigger asChild>
          <Link
            href={href}
            aria-current={active ? "page" : undefined}
            onPointerEnter={onIntent}
            onFocus={onIntent}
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
            <span ref={labelRef} className={LABEL}>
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
  children: string;
}) {
  const { labelRef, open, onOpenChange } = useLabelTooltip();

  return (
    <li>
      <Tooltip open={open} onOpenChange={onOpenChange}>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={onClick}
            className={cn(ROW, "text-ink-muted hover:text-ink")}
          >
            <Icon aria-hidden="true" className="size-4 shrink-0" />
            <span ref={labelRef} className={LABEL}>
              {children}
            </span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="right">{children}</TooltipContent>
      </Tooltip>
    </li>
  );
}
