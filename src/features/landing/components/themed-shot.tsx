import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";

interface ThemedShotProps {
  light: StaticImageData;
  dark: StaticImageData;
  alt: string;
  sizes: string;
  /** The hero board: load at once with high priority (LCP candidate). */
  eager?: boolean;
  className?: string;
}

/**
 * A real capture of the app in the current theme (FR-LAND-04, landing-page
 * decision 3). Both images are rendered; the `.dark` class the theme script
 * sets before hydration shows one. Static imports give `next/image` the
 * intrinsic size, so the box is reserved and nothing shifts. Lazy images that
 * are `display: none` are never fetched, so feature screens load one theme.
 */
export function ThemedShot({
  light,
  dark,
  alt,
  sizes,
  eager = false,
  className,
}: ThemedShotProps) {
  const common = {
    sizes,
    loading: eager ? "eager" : "lazy",
    fetchPriority: eager ? "high" : "auto",
  } as const;

  return (
    // A light bezel around the capture: the app's own housing is the page's
    // canvas color, so without it the screen's edge would disappear.
    // Concentric radii: 22 px outer = 14 px inner + 8 px inset (design system 8.1).
    <div className={cn("rounded-4xl bg-surface p-2 shadow-panel", className)}>
      <div className="overflow-hidden rounded-2xl shadow-card">
        <Image
          {...common}
          src={light}
          alt={alt}
          className="h-auto w-full dark:hidden"
        />
        <Image
          {...common}
          src={dark}
          // The hidden one is `display: none`, so only one alt is announced.
          alt={alt}
          className="hidden h-auto w-full dark:block"
        />
      </div>
    </div>
  );
}
