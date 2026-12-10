"use client";

import { MenuIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

/**
 * The sidebar under 768 px (design decision 1): a menu button left of the
 * wordmark opens the same sidebar content in a sheet from the left. Any link
 * or action in it closes the sheet, also a link to the current page.
 */
export function MobileNav({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  function closeOnSelect(event: React.MouseEvent<HTMLElement>) {
    const target = event.target as HTMLElement;
    if (target.closest("a, button")) setOpen(false);
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open navigation"
          className="col-start-1 row-start-1 ml-2 self-center justify-self-start md:hidden"
        >
          <MenuIcon />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        className="w-[min(288px,85vw)] md:hidden"
      >
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SheetDescription className="sr-only">
          Projects and the links of the open project.
        </SheetDescription>
        <nav
          aria-label="Main"
          onClick={closeOnSelect}
          className="min-h-0 flex-1 overflow-y-auto px-3 pt-10 pb-4"
        >
          {children}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
