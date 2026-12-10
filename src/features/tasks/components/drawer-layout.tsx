"use client";

import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetClose } from "@/components/ui/sheet";

/** Marks the element that takes focus when the drawer opens. */
export const DRAWER_AUTOFOCUS_ATTRIBUTE = "data-drawer-autofocus";

/**
 * The sticky 52 px header: close and an optional heading on the left, task
 * actions on the right.
 */
export function DrawerHeader({
  heading,
  children,
}: {
  heading?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-10 flex h-13 shrink-0 items-center justify-between gap-2 border-b border-line bg-raised px-3">
      <div className="flex min-w-0 items-center gap-2">
        <SheetClose asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Close"
            className="text-ink-muted hover:text-ink"
          >
            <XIcon aria-hidden="true" />
          </Button>
        </SheetClose>
        {heading}
      </div>
      {/* Copy link (`board-card-actions`). */}
      <div className="flex items-center gap-1">{children}</div>
    </div>
  );
}

/**
 * The sticky footer on `raised` (design decision 4), actions right-aligned.
 * It hides when its parts render nothing, as "Delete task" does for a member.
 */
export function DrawerFooter({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-raised p-4 empty:hidden">
      {children}
    </div>
  );
}

/** The scrolling area between the header and the footer. */
export const DRAWER_BODY =
  "flex min-h-0 flex-1 scrollbar-thin flex-col gap-5 overflow-y-auto overscroll-contain px-6 pt-5 pb-8";
