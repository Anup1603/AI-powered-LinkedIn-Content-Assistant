import { cn } from "@/lib/utils";

export function LinkedInMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex items-center justify-center rounded-sm bg-[#0a66c2] font-bold leading-none text-white",
        className
      )}
    >
      in
    </span>
  );
}
