"use client";

import { LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { copyTaskLink } from "../copy-task-link";
import { useTaskDrawer } from "./task-drawer-context";

/** The drawer header's "Copy link" button (FR-TASK-10, design decision 4). */
export function CopyTaskLinkButton() {
  const { taskId } = useTaskDrawer();
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Copy link"
            className="text-ink-muted hover:text-ink"
            onClick={() => void copyTaskLink(taskId)}
          >
            <LinkIcon aria-hidden="true" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Copy link</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
