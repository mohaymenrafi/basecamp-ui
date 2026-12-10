import { cn } from "@/lib/utils";

type SettingsSectionProps = {
  title: string;
  /** One sentence under the title. */
  description: string;
  /** The danger zone gets a `danger` border at 35 %. */
  tone?: "default" | "danger";
  children: React.ReactNode;
};

/** A settings block (design decision 3): title, one sentence, then the content. */
export function SettingsSection({
  title,
  description,
  tone = "default",
  children,
}: SettingsSectionProps) {
  const titleId = `settings-${title.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <section
      aria-labelledby={titleId}
      className={cn(
        "flex flex-col gap-4 rounded-lg border bg-surface p-6",
        tone === "danger" ? "border-danger/35" : "border-line",
      )}
    >
      <div className="flex flex-col gap-1">
        <h2 id={titleId} className="text-heading font-semibold text-ink">
          {title}
        </h2>
        <p className="text-small text-ink-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}
