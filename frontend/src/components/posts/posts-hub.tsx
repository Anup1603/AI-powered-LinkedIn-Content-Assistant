"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { LayoutList, Plus, PenLine, Search, AlertCircle } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { postsApi } from "@/lib/api/posts";
import type { Post } from "@/lib/constants";
import { cn } from "@/lib/utils";
import {
  PostStatusRail,
  type StatusFilter,
} from "@/components/posts/post-status-rail";
import { PostList } from "@/components/posts/post-list";
import { PostDetailPeek } from "@/components/posts/post-detail-peek";
import { PageHeader, PageBody } from "@/components/layout/page-header";

export function PostsHub() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeStatus, setActiveStatus] = useState<StatusFilter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | undefined>();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await postsApi.list();
        if (active) {
          setPosts(data);
          setError(null);
        }
      } catch {
        if (active) {
          setError("Could not load posts. Make sure the backend is running.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(() => {
    const result: Record<string, number> = { ALL: posts.length };
    for (const post of posts) {
      result[post.status] = (result[post.status] ?? 0) + 1;
    }
    return result;
  }, [posts]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return posts
      .filter((post) => activeStatus === "ALL" || post.status === activeStatus)
      .filter(
        (post) =>
          !query ||
          (post.title ?? "").toLowerCase().includes(query) ||
          post.content.toLowerCase().includes(query),
      )
      .sort(
        (a, b) =>
          new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
      );
  }, [posts, activeStatus, search]);

  const selected = useMemo(
    () => posts.find((post) => post.id === selectedId) ?? null,
    [posts, selectedId],
  );

  const handleChanged = useCallback((updated: Post) => {
    setPosts((prev) =>
      prev.map((post) => (post.id === updated.id ? updated : post)),
    );
  }, []);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        icon={LayoutList}
        title="Posts"
        subtitle="Everything you've drafted, scheduled, and published — in one trackable place."
        actions={
          <>
            <Link
              href="/editor"
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              <PenLine className="mr-1.5 h-3.5 w-3.5" />
              Write your own
            </Link>
            <Link
              href="/posts/new"
              className={buttonVariants({
                size: "sm",
                className:
                  "gradient-primary border-0 text-white shadow-lg shadow-primary/25",
              })}
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              Create Post
            </Link>
          </>
        }
      >
        {error && (
          <Card className="border-rose/30 bg-rose/5">
            <CardContent className="flex items-center gap-3 p-4">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose" />
              <p className="text-sm text-rose">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search posts by title or content…"
            className="pl-9"
          />
        </div>
      </PageHeader>

      <PageBody>
      <div className="grid gap-4 *:min-w-0 lg:grid-cols-[200px_1fr_360px] lg:items-start">
        <PostStatusRail
          active={activeStatus}
          counts={counts}
          onSelect={setActiveStatus}
        />
        <PostList
          posts={filtered}
          selectedId={selectedId}
          isLoading={isLoading}
          onSelect={setSelectedId}
        />
        <div className={cn(!selected && "hidden lg:block")}>
          <PostDetailPeek
            post={selected}
            onChanged={handleChanged}
            onClose={() => setSelectedId(undefined)}
          />
        </div>
      </div>
      </PageBody>
    </div>
  );
}
