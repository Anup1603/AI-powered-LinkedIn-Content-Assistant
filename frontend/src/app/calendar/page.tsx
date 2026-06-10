"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { CalendarDays, Filter, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { PostDetailPeek } from "@/components/posts/post-detail-peek";
import { STATUS_CONFIG, FORMAT_LABELS } from "@/lib/constants";
import type { Post, PostStatus } from "@/lib/constants";
import { postsApi } from "@/lib/api/posts";

const ContentCalendar = dynamic(
  () => import("@/components/calendar/content-calendar"),
  {
    ssr: false,
    loading: () => <Skeleton className="h-140 rounded-xl" />,
  },
);

const STATUS_FILTERS: PostStatus[] = ["DRAFT", "SCHEDULED", "PUBLISHED", "FAILED"];

export default function CalendarPage() {
  const [view, setView] = useState<"week" | "month" | "list">("month");
  const [activeFilters, setActiveFilters] = useState<PostStatus[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchPosts() {
      setIsLoading(true);
      try {
        const response = await postsApi.list();
        if (isMounted) setPosts(response.data);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchPosts();
    return () => {
      isMounted = false;
    };
  }, []);

  const toggleFilter = (status: PostStatus) => {
    setActiveFilters((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status],
    );
  };

  const filteredPosts = useMemo(() => {
    let result = posts;
    if (activeFilters.length > 0) {
      result = result.filter((p) => activeFilters.includes(p.status));
    }
    return [...result].sort((a, b) => {
      const dateA = a.scheduledFor || a.createdAt;
      const dateB = b.scheduledFor || b.createdAt;
      return new Date(dateA).getTime() - new Date(dateB).getTime();
    });
  }, [posts, activeFilters]);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedId) ?? null,
    [posts, selectedId],
  );

  const handleChanged = (updated: Post) =>
    setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

  return (
    <div className="max-w-7xl mx-auto">
      {/* Sticky header + filters */}
      <div className="sticky top-0 z-20 space-y-4 border-b border-border/50 bg-background/95 px-4 pt-4 pb-4 backdrop-blur sm:px-6 sm:pt-6 lg:px-8 lg:pt-8">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            Content Calendar
          </h1>
          <p className="text-sm text-muted-foreground">
            Plan and track your LinkedIn content at a glance.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
            <TabsList className="h-8 bg-card border border-border/50">
              <TabsTrigger value="month" className="text-xs h-6 px-3">
                Month
              </TabsTrigger>
              <TabsTrigger value="week" className="text-xs h-6 px-3">
                Week
              </TabsTrigger>
              <TabsTrigger value="list" className="text-xs h-6 px-3">
                List
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <Link
            href="/posts?create=1"
            className={buttonVariants({
              size: "sm",
              className: "h-8 gradient-primary text-white border-0",
            })}
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Create Post
          </Link>
        </div>
      </div>

      {/* ─── Filters ─── */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="h-3.5 w-3.5 text-muted-foreground" />
        {STATUS_FILTERS.map((status) => {
          const config = STATUS_CONFIG[status];
          const isActive = activeFilters.includes(status);
          return (
            <Button
              key={status}
              variant="outline"
              size="sm"
              className={`h-7 text-[10px] px-2.5 gap-1.5 ${
                isActive ? config.color + " border-transparent" : "border-border/50"
              }`}
              onClick={() => toggleFilter(status)}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${config.dotColor}`} />
              {config.label}
            </Button>
          );
        })}
      </div>
      </div>

      {/* ─── View content ─── */}
      <div className="px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {isLoading ? (
        <Skeleton className="h-140 rounded-xl" />
      ) : view === "list" ? (
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardContent className="p-0">
            {filteredPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <CalendarDays className="h-10 w-10 text-muted-foreground/40 mb-3" />
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  No posts found
                </h3>
                <p className="text-xs text-muted-foreground max-w-xs">
                  {activeFilters.length > 0
                    ? "Try clearing your filters to see more posts"
                    : "Create your first post to see it here"}
                </p>
              </div>
            ) : (
              filteredPosts.map((post, index) => {
                const statusConfig = STATUS_CONFIG[post.status];
                const displayDate = post.scheduledFor || post.createdAt;
                const date = new Date(displayDate);
                return (
                  <div key={post.id}>
                    <Link
                      href={`/editor/${post.id}`}
                      className="flex items-center gap-4 p-4 hover:bg-accent/50 transition-colors group"
                    >
                      <div className="flex flex-col items-center shrink-0 min-w-17.5">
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
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                          {post.title || "Untitled Post"}
                        </p>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge variant="secondary" className="text-[10px]">
                            {FORMAT_LABELS[post.format]}
                          </Badge>
                          <Badge
                            variant="outline"
                            className={`text-[10px] border-0 ${statusConfig.color}`}
                          >
                            <span
                              className={`mr-1 h-1.5 w-1.5 rounded-full ${statusConfig.dotColor} inline-block`}
                            />
                            {statusConfig.label}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                    {index < filteredPosts.length - 1 && (
                      <hr className="border-border/30" />
                    )}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      ) : (
        <ContentCalendar
          key={view}
          posts={filteredPosts}
          initialView={view === "week" ? "timeGridWeek" : "dayGridMonth"}
          onEventClick={setSelectedId}
        />
      )}
      </div>

      {/* ─── Event peek ─── */}
      <Dialog
        open={!!selectedId}
        onOpenChange={(open) => !open && setSelectedId(null)}
      >
        <DialogContent
          showCloseButton={false}
          className="sm:max-w-md border-0 bg-transparent p-0 shadow-none ring-0"
        >
          <DialogTitle className="sr-only">Post details</DialogTitle>
          {selectedPost && (
            <PostDetailPeek
              post={selectedPost}
              onChanged={handleChanged}
              onClose={() => setSelectedId(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
