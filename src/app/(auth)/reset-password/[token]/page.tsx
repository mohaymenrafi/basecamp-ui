import type { Metadata } from "next";
import { Suspense } from "react";
import {
  ResetPasswordForm,
  ResetPasswordShell,
} from "@/features/auth/components/reset-password-form";

export const metadata: Metadata = {
  title: "Set a new password · Project Camp",
};

// The token is known only at request time, so `useParams` suspends during
// prerendering; the form without a token is the static shell.
export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<ResetPasswordShell />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
