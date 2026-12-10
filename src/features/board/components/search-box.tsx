"use client";

import { SearchIcon, XIcon } from "lucide-react";
import { debounce, useQueryState } from "nuqs";
import { useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { boardSearchParams } from "../search-params";

/** The `q` URL write waits for a 150 ms pause in typing (FR-BOARD-07). */
const URL_DEBOUNCE = debounce(150);

/**
 * The title search (design decisions 1 and 4). The nuqs state is the input's
 * own state: it updates on every key press, and only the URL write is
 * debounced. The board filters on a deferred copy, so typing never waits.
 */
export function SearchBox() {
  const [q, setQ] = useQueryState("q", boardSearchParams.q);
  const inputRef = useRef<HTMLInputElement>(null);

  // Clearing writes the URL at once: there is nothing more to type.
  const clear = () => void setQ(null);

  return (
    <div className="relative min-w-0 flex-1 md:w-60 md:flex-none">
      <SearchIcon
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-ink-muted"
      />
      <Input
        ref={inputRef}
        role="searchbox"
        aria-label="Search tasks"
        placeholder="Search tasks…"
        autoComplete="off"
        spellCheck={false}
        value={q}
        onChange={(event) =>
          void setQ(event.target.value, { limitUrlUpdates: URL_DEBOUNCE })
        }
        onKeyDown={(event) => {
          if (event.key === "Escape" && q !== "") {
            event.preventDefault();
            clear();
          }
        }}
        className="pr-8 pl-8"
      />
      {q !== "" ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Clear search"
          onClick={() => {
            clear();
            inputRef.current?.focus();
          }}
          className="absolute top-1/2 right-0.5 size-7 -translate-y-1/2 text-ink-muted hover:text-ink"
        >
          <XIcon aria-hidden="true" />
        </Button>
      ) : null}
    </div>
  );
}
