"use client";

import { ChevronRight, Inbox } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_CONFIG, FORMAT_LABELS } from "@/lib/constants";
import type { Post } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface PostListProps {
  posts: Post[];
  selectedId?: string;
  isLoading: boolean;
  onSelect: (id: string) => void;
}

function displayDate(post: Post) {
  return post.scheduledFor || post.publishedAt || post.createdAt;
}

function shortDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function relativeTime(iso: string) {
  const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return shortDate(iso);
}

export function PostList({
  posts,
  selectedId,
  isLoading,
  onSelect,
}: PostListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3 rounded-xl border border-border/50 bg-card/80 p-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-16 rounded-lg" />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-border/50 bg-card/80 py-20 text-center">
        <Inbox className="mb-3 h-10 w-10 text-muted-foreground/40" />
        <h3 className="text-sm font-semibold text-foreground">No posts here</h3>
        <p className="mt-1 max-w-xs text-xs text-muted-foreground">
          Click “Create Post” to generate one, or “Write your own” to start from
          a blank editor.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border/50 bg-card/80">
      {posts.map((post, index) => {
        const statusConfig = STATUS_CONFIG[post.status];
        const date = new Date(displayDate(post));
        const isSelected = post.id === selectedId;
        return (
          <div key={post.id}>
            <button
              type="button"
              onClick={() => onSelect(post.id)}
              className={cn(
                "group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-accent/50",
                isSelected &&
                  "bg-primary/[0.07] shadow-[inset_3px_0_0_var(--primary)]",
              )}
            >
              <div className="flex min-w-16 flex-col items-center shrink-0">
                <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                  {date.toLocaleDateString("en-US", {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  })}
                </span>
                <span className="text-xs font-medium text-foreground">
                  {date.toLocaleTimeString("en-US", {
                    hour: "numeric",
                    minute: "2-digit",
                    hour12: true,
                  })}
                </span>
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="line-clamp-1 text-sm font-medium text-foreground group-hover:text-primary">
                  {post.title || "Untitled Post"}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {FORMAT_LABELS[post.format]}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={cn("border-0 text-[10px]", statusConfig.color)}
                  >
                    <span
                      className={cn(
                        "mr-1 inline-block h-1.5 w-1.5 rounded-full",
                        statusConfig.dotColor,
                      )}
                    />
                    {statusConfig.label}
                  </Badge>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Created {shortDate(post.createdAt)} · Updated{" "}
                  {relativeTime(post.updatedAt)}
                </p>
              </div>
              <ChevronRight
                className={cn(
                  "h-4 w-4 shrink-0 text-muted-foreground transition-opacity",
                  isSelected
                    ? "text-primary opacity-100"
                    : "opacity-40 group-hover:opacity-100",
                )}
              />
            </button>
            {index < posts.length - 1 && (
              <hr className="border-border/30" />
            )}
          </div>
        );
      })}
    </div>
  );
}
