"use client";

import { useQuery } from "@tanstack/react-query";
import { LogOutIcon, UserRoundIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserAvatar } from "@/components/user-avatar";
import { useLogout } from "@/features/auth/mutations";
import { meQueryOptions } from "@/features/auth/queries";
import { cn } from "@/lib/utils";

// `/account` gets its page in `account-page`.
const ACCOUNT = "/account" as Route;

const OPEN_KEYS = new Set(["Enter", " ", "ArrowDown", "ArrowUp"]);

/**
 * The avatar menu (FR-SHELL-04): username and email as read-only text, then
 * "Account" and "Log out". It reads the cached current user; `AuthGate`
 * fetches it. Opened with the keyboard, it appears without the scale-in.
 */
export function AccountMenu() {
  const { data: me } = useQuery(meQueryOptions);
  const logout = useLogout();
  const [openedByKeyboard, setOpenedByKeyboard] = useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Account menu"
          className="rounded-full"
          onPointerDown={() => setOpenedByKeyboard(false)}
          onKeyDown={(event) => {
            if (OPEN_KEYS.has(event.key)) setOpenedByKeyboard(true);
          }}
        >
          {me ? (
            <UserAvatar user={me} size={28} />
          ) : (
            <span
              aria-hidden="true"
              className="size-7 rounded-full bg-fill-selected"
            />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        className={cn(
          "w-64",
          openedByKeyboard && "data-[state=open]:animate-none",
        )}
      >
        <div className="px-2 py-1.5">
          <p className="truncate font-semibold text-ink">{me?.username}</p>
          <p className="truncate text-small text-ink-muted">{me?.email}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={ACCOUNT}>
            <UserRoundIcon aria-hidden="true" />
            Account
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => void logout()}>
          <LogOutIcon aria-hidden="true" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
