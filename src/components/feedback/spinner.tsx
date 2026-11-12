import { cn } from "@/lib/utils";

// 16 px ring with a 90° gap. It keeps turning under reduced motion because it
// is essential feedback (design system 9.2).
export function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={cn(
        "size-4 animate-spin [animation-duration:700ms]",
        className,
      )}
      {...props}
    >
      <circle
        cx="8"
        cy="8"
        r="6.25"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="29.45 9.82"
      />
    </svg>
  );
}
