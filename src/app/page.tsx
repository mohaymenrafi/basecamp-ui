import { LandingPage } from "@/features/landing/components/landing-page";

// The public landing page (PRD 11.18). Static: no API call and no session
// check, so it meets the `/login` budgets (FR-LAND-01, FR-LAND-03).
export default function Home() {
  return <LandingPage />;
}
