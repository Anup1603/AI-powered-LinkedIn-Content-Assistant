import { cn } from "@/lib/utils";

/**
 * Product brand glyph: a clean lowercase "in" wordmark with a small AI spark.
 * Renders white on a transparent background, so it sits inside the existing
 * `gradient-primary` tile in the sidebar / top bar.
 */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={cn("text-white", className)}
    >
      {/* i */}
      <circle cx="9.5" cy="9.3" r="1.9" fill="currentColor" />
      <path
        d="M9.5 14V24"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {/* n */}
      <path
        d="M16 24V16.5Q16 14 18.6 14T23 18V24"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* AI spark */}
      <path
        d="M26 4.5 L27 7 L29.5 8 L27 9 L26 11.5 L25 9 L22.5 8 L25 7 Z"
        fill="currentColor"
      />
    </svg>
  );
}
