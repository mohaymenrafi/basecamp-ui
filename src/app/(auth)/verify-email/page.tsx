import type { Metadata } from "next";
import { Suspense } from "react";
import {
  CheckInbox,
  CheckInboxFromParams,
} from "@/features/auth/components/check-inbox";

export const metadata: Metadata = {
  title: "Check your inbox · Project Camp",
};

// The prerendered HTML has the text without an email address; the client
// fills in a valid `email` param after hydration.
export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<CheckInbox email={null} />}>
      <CheckInboxFromParams />
    </Suspense>
  );
}
