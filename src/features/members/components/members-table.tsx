"use client";

import { useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ID, Member } from "@/types/api";
import { RoleBadge } from "./role-badge";

/** A cell slot: `members-manage` swaps the Role and Actions contents (design decision 3). */
export type MemberCell = React.ComponentType<{ member: Member }>;

function DefaultRoleCell({ member }: { member: Member }) {
  return <RoleBadge role={member.role} />;
}

function EmptyActionsCell() {
  return null;
}

/** The table frame (design system 7.3 and 11): max 1200 px, raised card. */
const FRAME =
  "max-w-300 overflow-x-auto rounded-xl bg-raised shadow-card scrollbar-thin";
const TABLE = "w-full min-w-195 table-fixed border-collapse text-left";
const HEAD_ROW = "h-9 border-b border-line";
const HEAD_CELL = "px-4 text-caption font-normal text-ink-muted";
const ROW = "group h-12 border-b border-line last:border-b-0";
const CELL = "px-4";

function Columns() {
  return (
    <colgroup>
      <col />
      <col className="w-[32%]" />
      <col className="w-32" />
      <col className="w-32" />
      <col className="w-24" />
    </colgroup>
  );
}

function Head() {
  return (
    <thead>
      <tr className={HEAD_ROW}>
        <th scope="col" className={HEAD_CELL}>
          Username
        </th>
        <th scope="col" className={HEAD_CELL}>
          Email
        </th>
        <th scope="col" className={HEAD_CELL}>
          Role
        </th>
        <th scope="col" className={HEAD_CELL}>
          Joined
        </th>
        <th scope="col" className={HEAD_CELL}>
          <span className="sr-only">Actions</span>
        </th>
      </tr>
    </thead>
  );
}

type MembersTableProps = {
  /** Already sorted (`selectSortedMembers`). */
  members: Member[];
  currentUserId: ID | undefined;
  RoleCell?: MemberCell;
  ActionsCell?: MemberCell;
};

/** The members of a project (PRD 11.12). Rows key on the membership id. */
export function MembersTable({
  members,
  currentUserId,
  RoleCell = DefaultRoleCell,
  ActionsCell = EmptyActionsCell,
}: MembersTableProps) {
  return (
    <TooltipProvider>
      <div className={FRAME}>
        <table className={TABLE}>
          <Columns />
          <Head />
          <tbody>
            {members.map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                isCurrentUser={member.user.id === currentUserId}
                RoleCell={RoleCell}
                ActionsCell={ActionsCell}
              />
            ))}
          </tbody>
        </table>
      </div>
    </TooltipProvider>
  );
}

type MemberRowProps = {
  member: Member;
  isCurrentUser: boolean;
  RoleCell: MemberCell;
  ActionsCell: MemberCell;
};

export function MemberRow({
  member,
  isCurrentUser,
  RoleCell,
  ActionsCell,
}: MemberRowProps) {
  return (
    <tr className={ROW}>
      <td className={CELL}>
        <div className="flex min-w-0 items-center gap-2.5">
          <UserAvatar user={member.user} size={28} />
          <span className="min-w-0 truncate text-body font-semibold text-ink">
            {member.user.username}
          </span>
          {/* FR-MEM-02. The design system's 10 px gap plus 8 px before the badge. */}
          {isCurrentUser ? (
            <Badge variant="neutral" className="-ml-0.5">
              You
            </Badge>
          ) : null}
        </div>
      </td>
      <td className={CELL}>
        <TruncatedText text={member.user.email} />
      </td>
      <td className={CELL}>
        <RoleCell member={member} />
      </td>
      <td className={cn(CELL, "text-small whitespace-nowrap text-ink-muted")}>
        <time dateTime={member.createdAt}>{formatDate(member.createdAt)}</time>
      </td>
      <td className={cn(CELL, "text-right")}>
        <ActionsCell member={member} />
      </td>
    </tr>
  );
}

/** Muted, truncated text with the full value in a tooltip only when it is cut off. */
function TruncatedText({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);

  return (
    <Tooltip
      open={open}
      onOpenChange={(next) => {
        const node = ref.current;
        setOpen(next && node !== null && node.scrollWidth > node.clientWidth);
      }}
    >
      <TooltipTrigger asChild>
        <span ref={ref} className="block truncate text-body text-ink-muted">
          {text}
        </span>
      </TooltipTrigger>
      <TooltipContent className="break-all">{text}</TooltipContent>
    </Tooltip>
  );
}

/** Four rows of the final 48 px height (design decision 4, PERF-30). */
export function MembersTableSkeleton() {
  return (
    <div className={FRAME}>
      <table className={TABLE}>
        <Columns />
        <Head />
        <tbody>
          {Array.from({ length: 4 }, (_, index) => (
            <tr key={index} className={ROW}>
              <td className={CELL}>
                <div className="flex items-center gap-2.5">
                  <Skeleton className="size-7 rounded-full" />
                  <Skeleton className="h-4 w-28" />
                </div>
              </td>
              <td className={CELL}>
                <Skeleton className="h-4 w-40" />
              </td>
              <td className={CELL}>
                <Skeleton className="h-5 w-16 rounded-full" />
              </td>
              <td className={CELL}>
                <Skeleton className="h-4 w-20" />
              </td>
              <td className={CELL} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
