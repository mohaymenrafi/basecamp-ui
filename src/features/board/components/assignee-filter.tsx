"use client";

import { useQuery } from "@tanstack/react-query";
import { useQueryState } from "nuqs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserAvatar } from "@/components/user-avatar";
import { membersOptions } from "@/features/members/queries";
import { cn } from "@/lib/utils";
import type { ID, Member } from "@/types/api";
import { ASSIGNEE_ME, ASSIGNEE_UNASSIGNED } from "../filter-tasks";
import { boardSearchParams } from "../search-params";

/** Radix Select items cannot have an empty value, so All has a word. */
const ALL = "all";

function memberName(member: Member): string {
  return member.user.fullname?.trim() || member.user.username;
}

/**
 * The assignee filter (FR-BOARD-08, design decision 4): All, Me and
 * Unassigned, a separator, then the members with their avatars. An active
 * filter looks selected (`fill-selected`), not pine.
 */
export function AssigneeFilter({ projectId }: { projectId: ID }) {
  const [assignee, setAssignee] = useQueryState(
    "assignee",
    boardSearchParams.assignee,
  );
  return (
    <AssigneeSelect
      projectId={projectId}
      value={assignee}
      onChange={(value) => void setAssignee(value)}
    />
  );
}

interface AssigneeSelectProps {
  projectId: ID;
  /** `me`, `unassigned`, a member's user id, or `null` for All. */
  value: string | null;
  onChange: (value: string | null) => void;
}

/**
 * The assignee select itself, controlled, so the board and the list view each
 * keep the value in their own URL state.
 */
export function AssigneeSelect({
  projectId,
  value: assignee,
  onChange,
}: AssigneeSelectProps) {
  const { data: members = [] } = useQuery(membersOptions(projectId));
  const selected =
    assignee === null || assignee === ASSIGNEE_ME
      ? undefined
      : assignee === ASSIGNEE_UNASSIGNED
        ? null
        : members.find((member) => member.user.id === assignee);

  let label: React.ReactNode;
  let accessibleName: string;
  if (assignee === null) {
    label = accessibleName = "Assignee: All";
  } else if (assignee === ASSIGNEE_ME) {
    label = accessibleName = "Assignee: Me";
  } else if (selected === null) {
    accessibleName = "Assignee: Unassigned";
    label = "Unassigned";
  } else if (selected) {
    const name = memberName(selected);
    accessibleName = `Assignee: ${name}`;
    label = (
      <>
        <UserAvatar user={selected.user} size={20} />
        <span className="truncate">{name}</span>
      </>
    );
  } else {
    // A user id whose member has not loaded, or who left the project.
    label = accessibleName = "Assignee";
  }

  return (
    <Select
      value={assignee ?? ALL}
      onValueChange={(value) => onChange(value === ALL ? null : value)}
    >
      <SelectTrigger
        size="md"
        aria-label={accessibleName}
        className={cn(
          "w-auto max-w-60 min-w-36",
          assignee !== null && "bg-fill-selected",
        )}
      >
        <SelectValue>{label}</SelectValue>
      </SelectTrigger>
      <SelectContent align="start">
        <SelectItem value={ALL}>All</SelectItem>
        <SelectItem value={ASSIGNEE_ME}>Me</SelectItem>
        <SelectItem value={ASSIGNEE_UNASSIGNED}>
          <OptionLabel avatar={<UserAvatar user={null} size={20} />}>
            Unassigned
          </OptionLabel>
        </SelectItem>
        {members.length > 0 ? <SelectSeparator /> : null}
        {members.map((member) => (
          <SelectItem key={member.user.id} value={member.user.id}>
            <OptionLabel avatar={<UserAvatar user={member.user} size={20} />}>
              {memberName(member)}
            </OptionLabel>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** An avatar 8 px before the name (design system 10). */
function OptionLabel({
  avatar,
  children,
}: {
  avatar: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      {avatar}
      <span className="truncate">{children}</span>
    </span>
  );
}
