import { SettingsSection } from "@/components/layout/settings-section";
import { UserAvatar } from "@/components/user-avatar";
import { formatDate } from "@/lib/format";
import type { CurrentUser } from "@/types/api";

/** The read-only profile (PRD 11.14, design decision 2). */
export function ProfileSection({ user }: { user: CurrentUser }) {
  return (
    <SettingsSection
      title="Profile"
      description="Your name and email as other members see them."
    >
      <div className="flex items-center gap-4">
        <UserAvatar user={user} size={48} />
        <div className="flex min-w-0 flex-col gap-0.5">
          <p className="text-heading font-semibold text-ink">{user.username}</p>
          <p className="text-body [overflow-wrap:anywhere] text-ink-muted">
            {user.email}
          </p>
          <p className="text-small text-ink-muted">
            Member since {formatDate(user.createdAt)}
          </p>
        </div>
      </div>
    </SettingsSection>
  );
}
