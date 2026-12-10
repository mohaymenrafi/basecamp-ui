import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Pagination as PaginationData } from "@/types/api";

interface PaginationProps {
  /** The `pagination` object of the current page, from the API. */
  pagination: PaginationData;
  onPageChange: (page: number) => void;
  /** True while the next page loads: both buttons are off. */
  disabled?: boolean;
  className?: string;
}

/**
 * "Previous", "Page X of Y" and "Next" (FR-LIST-03). The buttons follow the
 * API's `hasPrevPage` and `hasNextPage`; Y is at least 1, so an empty list
 * reads "Page 1 of 1". Reused by every paginated list.
 */
export function Pagination({
  pagination,
  onPageChange,
  disabled = false,
  className,
}: PaginationProps) {
  const { page, totalPages, hasPrevPage, hasNextPage } = pagination;

  return (
    <nav
      aria-label="Pagination"
      className={cn("flex items-center justify-end gap-3", className)}
    >
      <Button
        variant="outline"
        size="md"
        disabled={disabled || !hasPrevPage}
        onClick={() => onPageChange(page - 1)}
      >
        <ChevronLeftIcon aria-hidden="true" data-icon="inline-start" />
        Previous
      </Button>
      <span
        className="text-small text-ink-muted tabular-nums"
        aria-live="polite"
      >
        Page {page} of {Math.max(1, totalPages)}
      </span>
      <Button
        variant="outline"
        size="md"
        disabled={disabled || !hasNextPage}
        onClick={() => onPageChange(page + 1)}
      >
        Next
        <ChevronRightIcon aria-hidden="true" data-icon="inline-end" />
      </Button>
    </nav>
  );
}
