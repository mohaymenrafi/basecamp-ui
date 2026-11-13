import type { Metadata } from "next";
import { Suspense } from "react";
import {
  VerifyToken,
  VerifyingCard,
} from "@/features/auth/components/verify-token";

export const metadata: Metadata = {
  title: "Verify your email · Project Camp",
};

// The token is known only at request time, so `useParams` suspends during
// prerendering; the loading card is the static shell.
export default function VerifyTokenPage() {
  return (
    <Suspense fallback={<VerifyingCard />}>
      <VerifyToken />
    </Suspense>
  );
}
