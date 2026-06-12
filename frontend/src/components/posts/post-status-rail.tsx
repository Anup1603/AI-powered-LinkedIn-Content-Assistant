"use client";

import Link from "next/link";
import { PenLine } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { STATUS_CONFIG, POST_STATUS_GROUPS } from "@/lib/constants";
import type { PostStatus } from "@/lib/constants";
import { cn } from "@/lib/utils";

export type StatusFilter = PostStatus | "ALL";

interface PostStatusRailProps {
  active: StatusFilter;
  counts: Record<string, number>;
  onSelect: (value: StatusFilter) => void;
}

export function PostStatusRail({
  active,
  counts,
  onSelect,
}: PostStatusRailProps) {
  return (
    <div className="rounded-xl border border-border/50 bg-card/80 p-2.5">
      <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
        Status
      </p>
      <div className="flex gap-1 overflow-x-auto lg:flex-col">
        {POST_STATUS_GROUPS.map((group) => {
          const isActive = active === group.key;
          const dot =
            group.key === "ALL"
              ? null
              : STATUS_CONFIG[group.key as PostStatus].dotColor;
          return (
            <button
              key={group.key}
              type="button"
              onClick={() => onSelect(group.key)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors lg:shrink",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {dot && <span className={cn("h-2 w-2 rounded-full", dot)} />}
              {group.label}
              <span className="ml-auto pl-2 text-xs opacity-80">
                {counts[group.key] ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      <Separator className="my-2.5" />

      <Link
        href="/editor"
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "w-full justify-center",
        })}
      >
        <PenLine className="mr-1.5 h-3.5 w-3.5" />
        Write your own
      </Link>
    </div>
  );
}
