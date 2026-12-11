import { ArrowUpRight } from "lucide-react";
import type { StaticImageData } from "next/image";
import Link from "next/link";
import { Blaze } from "@/components/blaze";
import { Wordmark } from "@/components/brand/wordmark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import boardDark from "../media/board-dark.webp";
import boardLight from "../media/board-light.webp";
import dragDark from "../media/drag-dark.webp";
import dragLight from "../media/drag-light.webp";
import drawerDark from "../media/drawer-dark.webp";
import drawerLight from "../media/drawer-light.webp";
import membersDark from "../media/members-dark.webp";
import membersLight from "../media/members-light.webp";
import { LandingDemoButton } from "./landing-demo-button";
import { ThemedShot } from "./themed-shot";

const FRONTEND_REPO = "https://github.com/mohaymenrafi/basecamp-ui";
const API_REPO = "https://github.com/mohaymenrafi/basecamp-api";
const PORTFOLIO = "https://mhrafi.dev";

const GUTTER = "mx-auto w-full max-w-6xl px-4 md:px-6";

// The hero's one load sequence: each part fades and rises 60 ms after the one
// before it (design system 9.2). Reduced motion keeps the fade only.
const RISE = "animate-rise motion-reduce:[--rise-distance:0px]";

const LANES = [
  { status: "backlog", label: "Backlog" },
  { status: "todo", label: "To do" },
  { status: "in-progress", label: "In progress" },
  { status: "done", label: "Done" },
] as const;

const BUILD_NOTES = [
  {
    title: "Next.js 16 and React 19",
    body: "App Router with static pages for the public routes. TanStack Query holds the server state, with optimistic updates on the board.",
  },
  {
    title: "A typed API contract",
    body: "The client is generated from the API’s OpenAPI spec, so a breaking backend change fails the build, not the user.",
  },
  {
    title: "Measured Core Web Vitals",
    body: "Real-user LCP, INP and CLS from every deploy, checked against budgets for each route.",
  },
];

/**
 * The public page at `/` (PRD 11.18, landing-page design). Server-rendered and
 * static: no API call and no session check (FR-LAND-01, FR-LAND-03). The demo
 * buttons are the only client code.
 */
export function LandingPage() {
  return (
    // Its own scroll area under the preview banner (design system 7.2).
    <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-canvas">
      <header
        className={cn(
          GUTTER,
          "flex h-16 shrink-0 items-center justify-between gap-3",
        )}
      >
        <Wordmark />
        <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
          <Button asChild variant="ghost">
            <Link href="/login">Log in</Link>
          </Button>
          <LandingDemoButton variant="outline" size="md" />
        </nav>
      </header>

      <main className="flex-1">
        <section
          aria-labelledby="landing-title"
          className={cn(GUTTER, "pt-10 md:pt-20")}
        >
          <h1
            id="landing-title"
            className={cn(
              RISE,
              "max-w-[18ch] text-display font-semibold text-balance text-ink md:text-hero",
            )}
          >
            A calm Kanban board for small teams.
          </h1>
          <p
            className={cn(
              RISE,
              "mt-4 max-w-xl text-heading text-pretty text-ink-muted [animation-delay:60ms]",
            )}
          >
            Create a project, invite your team, and move tasks from backlog to
            done. Every member has a role, so everyone sees what they can
            change.
          </p>
          <div
            className={cn(
              RISE,
              "mt-8 flex flex-wrap items-center gap-3 [animation-delay:120ms]",
            )}
          >
            <LandingDemoButton variant="default" size="lg" />
            <Button asChild variant="ghost" size="lg">
              <Link href="/register">Create an account</Link>
            </Button>
          </div>
          <p
            className={cn(
              RISE,
              "mt-3 text-caption text-ink-muted [animation-delay:180ms]",
            )}
          >
            The demo logs you in as Alice, with sample projects and tasks.
          </p>
          <ThemedShot
            eager
            light={boardLight}
            dark={boardDark}
            alt="The board of the Website Redesign project: four lanes from Backlog to Done, each with a task card showing its subtask progress and assignee."
            sizes="(min-width: 1152px) 1104px, 100vw"
            className={cn(
              RISE,
              "mt-10 [--rise-distance:24px] [animation-delay:240ms] md:mt-14",
            )}
          />
        </section>

        <div
          className={cn(
            GUTTER,
            "flex flex-col gap-16 py-16 md:gap-24 md:py-24",
          )}
        >
          <Feature
            id="feature-board"
            title="Drag tasks across the board"
            body="Four lanes, from Backlog to Done. Drag a card to change its status, or add a task at the bottom of a lane. Filters and search narrow the board in place."
            light={dragLight}
            dark={dragDark}
            alt="A card lifted mid-drag from Backlog over the To do lane, which is tinted as the drop target; a dashed slot marks where the card came from."
          >
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-small text-ink">
              {LANES.map((lane) => (
                <li
                  key={lane.status}
                  className="inline-flex items-center gap-2"
                >
                  <Blaze status={lane.status} />
                  {lane.label}
                </li>
              ))}
            </ul>
          </Feature>
          <Feature
            id="feature-drawer"
            reverse
            title="Every detail in one drawer"
            body="Open a task to edit its title and description, set the status and assignee, and tick off subtasks. The board stays in view behind it."
            light={drawerLight}
            dark={drawerDark}
            alt="The task drawer for “Design homepage mockup”: status In progress, assignee Bob Smith, a description and three finished subtasks."
          />
          <Feature
            id="feature-members"
            title="Roles for every member"
            body="Owners, admins and members each see only the actions they can take. Add people by email and change a role at any time."
            light={membersLight}
            dark={membersDark}
            alt="The members page: alice is the owner, bob an admin and carol a member, each with a role menu."
          />

          <section
            aria-labelledby="landing-build"
            className="reveal-on-scroll rounded-3xl bg-surface p-6 shadow-panel md:p-10"
          >
            <h2
              id="landing-build"
              className="text-title font-semibold text-balance text-ink md:text-display"
            >
              How it is built
            </h2>
            <p className="mt-2 max-w-xl text-heading text-pretty text-ink-muted">
              For technical reviewers: the choices behind the app.
            </p>
            <div className="mt-8 grid gap-6 md:grid-cols-3 md:gap-8">
              {BUILD_NOTES.map((note) => (
                <div key={note.title}>
                  <h3 className="text-heading font-semibold text-ink">
                    {note.title}
                  </h3>
                  <p className="mt-1 text-body text-pretty text-ink-muted">
                    {note.body}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <RepoLink href={FRONTEND_REPO}>Frontend on GitHub</RepoLink>
              <RepoLink href={API_REPO}>API on GitHub</RepoLink>
            </div>
          </section>
        </div>
      </main>

      <footer className={GUTTER}>
        <p className="flex flex-wrap gap-x-1 border-t border-line py-6 text-caption text-ink-muted">
          Built by Mohaymen Rafi.
          <a
            href={PORTFOLIO}
            className="rounded-sm text-ink underline-offset-4 hover:underline"
          >
            mhrafi.dev
          </a>
        </p>
      </footer>
    </div>
  );
}

interface FeatureProps {
  id: string;
  title: string;
  body: string;
  light: StaticImageData;
  dark: StaticImageData;
  alt: string;
  /** Puts the screen on the left from 1024 px, so the blocks alternate. */
  reverse?: boolean;
  children?: React.ReactNode;
}

function Feature({
  id,
  title,
  body,
  light,
  dark,
  alt,
  reverse = false,
  children,
}: FeatureProps) {
  return (
    <section
      aria-labelledby={id}
      className="grid items-center gap-6 lg:grid-cols-12 lg:gap-12"
    >
      <div
        className={cn(
          "reveal-on-scroll lg:col-span-5",
          reverse && "lg:order-2",
        )}
      >
        <h2
          id={id}
          className="text-title font-semibold text-balance text-ink md:text-display"
        >
          {title}
        </h2>
        <p className="mt-3 max-w-[60ch] text-heading text-pretty text-ink-muted">
          {body}
        </p>
        {children}
      </div>
      <ThemedShot
        light={light}
        dark={dark}
        alt={alt}
        sizes="(min-width: 1152px) 616px, (min-width: 1024px) 55vw, 100vw"
        className={cn(
          "reveal-on-scroll lg:col-span-7",
          reverse && "lg:order-1",
        )}
      />
    </section>
  );
}

function RepoLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Button asChild variant="outline">
      <a href={href} target="_blank" rel="noreferrer">
        {children}
        <ArrowUpRight data-icon="inline-end" aria-hidden="true" />
      </a>
    </Button>
  );
}
