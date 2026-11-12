import { Button } from "@/components/ui/button";

// Placeholder until `auth-guard-session` and `app-shell` give "/" a real job.
export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 p-6">
      <h1 className="text-display font-semibold">Project Camp</h1>
      <div className="flex gap-2">
        <Button size="lg">Log in</Button>
        <Button size="lg" variant="outline">
          Create account
        </Button>
      </div>
    </main>
  );
}
