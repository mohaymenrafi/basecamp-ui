import Image from "next/image";
import { cn } from "@/lib/utils";
import { hasAvatarImage, initials } from "@/lib/format";
import { identityFor } from "@/lib/identity";
import type { UserSummary } from "@/types/api";

const SIZES = {
  20: "size-5",
  24: "size-6",
  28: "size-7",
  32: "size-8",
  48: "size-12 text-heading",
} as const;

type AvatarSize = keyof typeof SIZES;

type UserAvatarProps = {
  /** `null` renders the unassigned slot (a dashed circle). */
  user: Pick<UserSummary, "id" | "username" | "fullname" | "avatar"> | null;
  size?: AvatarSize;
  className?: string;
};

/**
 * A real avatar image with a fixed size, or initials on the user's identity
 * hue with no image request (PERF-18, design system 11). Decorative: the
 * name next to it carries the meaning.
 */
export function UserAvatar({ user, size = 24, className }: UserAvatarProps) {
  const base = cn(
    "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full select-none",
    SIZES[size],
    className,
  );

  if (!user) {
    // It carries meaning ("no assignee"), so it uses `line-strong` for 3:1.
    return (
      <span
        aria-hidden="true"
        data-slot="avatar-unassigned"
        className={cn(base, "border border-dashed border-line-strong")}
      />
    );
  }

  if (hasAvatarImage(user)) {
    return (
      <span aria-hidden="true" data-slot="avatar" className={base}>
        {/* `unoptimized`: no image host is configured until avatar upload exists. */}
        <Image
          src={user.avatar.url!}
          alt=""
          width={size}
          height={size}
          unoptimized
          className="size-full object-cover"
        />
        <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-ink/8 ring-inset" />
      </span>
    );
  }

  const identity = identityFor(user.id);
  return (
    <span
      aria-hidden="true"
      data-slot="avatar"
      data-identity={identity}
      className={cn(base, size !== 48 && "text-caption", "font-semibold")}
      style={{
        background: `var(--id-${identity}-bg)`,
        color: `var(--id-${identity}-fg)`,
      }}
    >
      {initials(user)}
    </span>
  );
}
