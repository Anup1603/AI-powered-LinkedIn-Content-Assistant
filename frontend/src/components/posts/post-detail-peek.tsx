"use client";

import { useState } from "react";
import Link from "next/link";
import { PenLine, Copy, Check, MousePointerClick, X } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { PostStatusControl } from "@/components/posts/post-status-control";
import { FORMAT_LABELS, TONE_LABELS } from "@/lib/constants";
import type { Post } from "@/lib/constants";

interface PostDetailPeekProps {
  post: Post | null;
  onChanged: (post: Post) => void;
  onClose?: () => void;
}

function formatDateTime(iso?: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function PostDetailPeek({
  post,
  onChanged,
  onClose,
}: PostDetailPeekProps) {
  const [copied, setCopied] = useState(false);

  if (!post) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border/50 bg-card/40 px-6 py-16 text-center">
        <MousePointerClick className="mb-3 h-8 w-8 text-muted-foreground/40" />
        <p className="text-sm font-medium text-foreground">Select a post</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Pick a post from the list to preview it and change its status.
        </p>
      </div>
    );
  }

  const wordCount = post.content.split(/\s+/).filter(Boolean).length;
  const scheduled = formatDateTime(post.scheduledFor);
  const published = formatDateTime(post.publishedAt);

  function handleCopy() {
    if (!post) return;
    navigator.clipboard.writeText(post.content);
    setCopied(true);
    toast.success("Copied to clipboard.");
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-xl border border-border/50 bg-card/80 p-5 lg:sticky lg:top-6">
      <div className="flex items-start justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/60">
          Selected post
        </span>
        <div className="flex items-center gap-1">
          <PostStatusControl
            postId={post.id}
            status={post.status}
            scheduledFor={post.scheduledFor}
            onChanged={onChanged}
          />
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              title="Close"
              className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      <h3 className="mt-3 text-base font-semibold leading-snug text-foreground">
        {post.title || "Untitled Post"}
      </h3>

      <div className="relative mt-3 max-h-52 overflow-hidden rounded-lg border border-border/40 bg-background/50 p-3">
        <p className="whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/85">
          {post.content}
        </p>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-linear-to-t from-card to-transparent" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        <span>{FORMAT_LABELS[post.format]}</span>
        <span>·</span>
        <span>{TONE_LABELS[post.tone]} tone</span>
        <span>·</span>
        <span>{wordCount} words</span>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
        {scheduled && <span>Scheduled {scheduled}</span>}
        {published && <span>Published {published}</span>}
        {!scheduled && !published && (
          <span>Updated {formatDateTime(post.updatedAt)}</span>
        )}
      </div>

      <Separator className="my-4" />

      <div className="flex items-center gap-2">
        <Link
          href={`/editor/${post.id}`}
          className={buttonVariants({
            size: "sm",
            className:
              "flex-1 justify-center gradient-primary border-0 text-white",
          })}
        >
          <PenLine className="mr-1.5 h-3 w-3" />
          Edit
        </Link>
        <Button variant="outline" size="sm" onClick={handleCopy}>
          {copied ? (
            <Check className="mr-1.5 h-3 w-3" />
          ) : (
            <Copy className="mr-1.5 h-3 w-3" />
          )}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}
