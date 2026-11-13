import type { Metadata } from "next";
import { NotFoundState } from "@/components/feedback/not-found-state";
import { AUTH_CARD_CLASS } from "@/features/auth/components/auth-card";
import { AuthShell } from "@/features/auth/components/auth-shell";

export const metadata: Metadata = {
  title: "Page not found · Project Camp",
};

/** Unknown routes (PRD 11.16): a centered card, no shell. */
export default function NotFound() {
  return (
    <AuthShell>
      <div className={AUTH_CARD_CLASS}>
        <NotFoundState title="This page does not exist." />
      </div>
    </AuthShell>
  );
}
