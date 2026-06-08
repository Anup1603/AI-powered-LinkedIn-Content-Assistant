"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Filter,
  Plus,
  Clock,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_CONFIG, FORMAT_LABELS } from "@/lib/constants";
import type { Post, PostStatus } from "@/lib/constants";
import { postsApi } from "@/lib/api/posts";
import { ComingSoon } from "@/components/shared/coming-soon";

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STATUS_FILTERS: PostStatus[] = ["DRAFT", "SCHEDULED", "PUBLISHED", "FAILED"];

export default function CalendarPage() {
  const [view, setView] = useState<"week" | "month" | "list">("list");
  const [activeFilters, setActiveFilters] = useState<PostStatus[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentDate = new Date();
  const monthYear = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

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
    return () => { isMounted = false; };
  }, []);

  const toggleFilter = (status: PostStatus) => {
    setActiveFilters((prev) =>
      prev.includes(status) ? prev.filter((s) => s !== status) : [...prev, status]
    );
  };

  const filteredPosts = useMemo(() => {
    let result = posts;
    if (activeFilters.length > 0) {
      result = result.filter((p) => activeFilters.includes(p.status));
    }
    return result.sort((a, b) => {
      const dateA = a.scheduledFor || a.createdAt;
      const dateB = b.scheduledFor || b.createdAt;
      return new Date(dateA).getTime() - new Date(dateB).getTime();
    });
  }, [posts, activeFilters]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <CalendarDays className="h-6 w-6 text-primary" />
            Content Calendar
          </h1>
          <p className="text-sm text-muted-foreground">
            Plan and schedule your LinkedIn content
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Tabs value={view} onValueChange={(v) => setView(v as "week" | "month" | "list")}>
            <TabsList className="h-8 bg-card border border-border/50">
              <TabsTrigger value="list" className="text-xs h-6 px-3">List</TabsTrigger>
              <TabsTrigger value="week" className="text-xs h-6 px-3">Week</TabsTrigger>
              <TabsTrigger value="month" className="text-xs h-6 px-3">Month</TabsTrigger>
            </TabsList>
          </Tabs>
          <Link
            href="/generate"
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

      {/* ─── Month Navigation ─── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-base font-semibold min-w-[160px] text-center">{monthYear}</h2>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" className="text-xs ml-2">Today</Button>
        </div>

        {/* Filters */}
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

      {/* ─── View Content ─── */}
      {view === "list" ? (
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4 space-y-3">
                {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-16 rounded-lg" />)}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <CalendarDays className="h-10 w-10 text-muted-foreground/40 mb-3" />
                <h3 className="text-sm font-semibold text-foreground mb-1">
                  No posts found
                </h3>
                <p className="text-xs text-muted-foreground max-w-xs">
                  {activeFilters.length > 0
                    ? "Try clearing your filters to see more posts"
                    : "Create your first post to see it here"
                  }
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
                      <div className="flex flex-col items-center shrink-0 min-w-[70px]">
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
                            <span className={`mr-1 h-1.5 w-1.5 rounded-full ${statusConfig.dotColor} inline-block`} />
                            {statusConfig.label}
                          </Badge>
                        </div>
                      </div>
                    </Link>
                    {index < filteredPosts.length - 1 && <hr className="border-border/30" />}
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      ) : (
        <ComingSoon
          feature="Calendar Grid View"
          description="The interactive week and month calendar views with drag-and-drop rescheduling are under development. Use the List view to see all your posts."
        />
      )}
    </div>
  );
}
