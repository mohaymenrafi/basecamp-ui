"use client";

import { LockIcon } from "lucide-react";
import {
  INLINE_SELECT_TRIGGER,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { can } from "@/lib/permissions";
import type { Member } from "@/types/api";
import { useUpdateMemberRole } from "../mutations";
import { ADDABLE_ROLES } from "../schemas";
import {
  targetContext,
  useMembersViewer,
  type MembersViewer,
} from "./members-viewer";
import { ROLE_LABEL, RoleBadge } from "./role-badge";

/** Why the role is locked (PRD 12.1 rule 3, member-management spec). */
export const ROLE_LOCKED_MESSAGE = {
  owner: "The owner role cannot change.",
  self: "You cannot change your own role.",
} as const;

/**
 * Why a manager cannot change this row's role, or `null` when the row is not
 * locked for them (design decision 1).
 */
function lockReason(viewer: MembersViewer, member: Member): string | null {
  if (!can(viewer.role, "member.add")) return null;
  if (member.role === "owner") return ROLE_LOCKED_MESSAGE.owner;
  if (member.user.id === viewer.currentUserId) return ROLE_LOCKED_MESSAGE.self;
  return null;
}

/**
 * The Role cell (FR-MEM-05, design decision 1): a select when the viewer may
 * change this role, a locked select with a tooltip on the owner's and the
 * viewer's own row for managers, and a badge otherwise.
 */
export function RoleCell({ member }: { member: Member }) {
  const viewer = useMembersViewer();
  if (can(viewer.role, "member.updateRole", targetContext(viewer, member))) {
    return <RoleSelect member={member} />;
  }
  const reason = lockReason(viewer, member);
  if (reason) return <LockedRole member={member} reason={reason} />;
  return <RoleBadge role={member.role} />;
}

function RoleSelect({ member }: { member: Member }) {
  const { projectId } = useMembersViewer();
  const updateRole = useUpdateMemberRole(projectId);

  return (
    <Select
      value={member.role}
      onValueChange={(next) => {
        if (next === member.role) return;
        updateRole.mutate({
          userId: member.user.id,
          role: next as (typeof ADDABLE_ROLES)[number],
        });
      }}
    >
      <SelectTrigger
        aria-label={`Role of ${member.user.username}`}
        className={`-ml-2 ${INLINE_SELECT_TRIGGER}`}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="start">
        {/* Never "Owner" (FR-MEM-07). */}
        {ADDABLE_ROLES.map((role) => (
          <SelectItem key={role} value={role}>
            {ROLE_LABEL[role]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * The disabled select (design decision 3): the value in `ink-muted` and a
 * 12 px lock where the chevron would be. It is a focusable span, not a
 * disabled button, so keyboard users reach it and read the tooltip.
 */
function LockedRole({ member, reason }: { member: Member; reason: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          tabIndex={0}
          aria-label={`Role of ${member.user.username}: ${ROLE_LABEL[member.role]}. ${reason}`}
          className="-ml-2 inline-flex h-7 cursor-not-allowed items-center gap-1.5 rounded-lg px-2 text-body text-ink-muted pointer-coarse:h-10"
        >
          {ROLE_LABEL[member.role]}
          <LockIcon aria-hidden="true" className="size-3 shrink-0" />
        </span>
      </TooltipTrigger>
      <TooltipContent>{reason}</TooltipContent>
    </Tooltip>
  );
}
