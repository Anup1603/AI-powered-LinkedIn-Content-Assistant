"use client";

import Link from "next/link";
import { LinkedInMark } from "@/components/shared/linkedin-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";

/** Compact top bar shown only on mobile, where the sidebar is hidden. */
export function MobileTopBar() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-border/50 bg-background/95 px-4 backdrop-blur-lg md:hidden">
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary shadow-lg shadow-indigo/20">
          <LinkedInMark className="h-4 w-4 text-[9px]" />
        </div>
        <span className="text-sm font-semibold tracking-tight text-foreground">
          LinkedIn AI Studio
        </span>
      </Link>
      <ThemeToggle variant="icon" />
    </header>
  );
}
