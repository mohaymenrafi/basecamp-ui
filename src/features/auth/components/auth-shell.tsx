import { Wordmark } from "@/components/brand/wordmark";

interface AuthShellProps {
  children: React.ReactNode;
  /**
   * Optional side panel. Unused since D-23 (design system 12.3). Without it the
   * form column fills the width.
   */
  panel?: React.ReactNode;
}

/**
 * The frame of the auth pages: the wordmark at the top left and the form
 * centered a little above the middle (rows 9fr / auto / 11fr put its center
 * at about 45 %). It fills the rest of the body column, so the preview banner
 * never adds a page scrollbar (design system 7.2).
 */
export function AuthShell({ children, panel }: AuthShellProps) {
  return (
    <div className="flex min-h-0 flex-1 bg-canvas">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="p-6">
          <Wordmark />
        </header>
        <main className="grid flex-1 grid-rows-[9fr_auto_11fr] justify-items-center px-4 pb-6">
          <div className="row-start-2 w-full max-w-100">{children}</div>
        </main>
      </div>
      {panel}
    </div>
  );
}
