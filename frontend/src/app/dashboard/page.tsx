"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import {
  FileText,
  CalendarClock,
  CheckCircle2,
  Sparkles,
  Send,
  ArrowRight,
  Clock,
  TrendingUp,
  Zap,
  AlertCircle,
  Plus,
  PieChart,
  Activity,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_CONFIG, FORMAT_LABELS } from "@/lib/constants";
import type { Post, PostStatus } from "@/lib/constants";
import { postsApi } from "@/lib/api/posts";
import { userApi } from "@/lib/api/user";
import { PageHeader, PageBody } from "@/components/layout/page-header";

function formatRelativeTime(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

// ─── Stat Card Component ───
function StatCard({
  title,
  value,
  icon: Icon,
  accent,
  trend,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  accent: string;
  trend?: string;
}) {
  return (
    <Card className="relative overflow-hidden border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:border-border">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold tracking-tight text-foreground">{value}</p>
            {trend && (
              <div className="flex items-center gap-1 text-xs text-emerald">
                <TrendingUp className="h-3 w-3" />
                <span>{trend}</span>
              </div>
            )}
          </div>
          <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Status Breakdown (SVG donut) ───
function StatusBreakdown({
  data,
}: {
  data: {
    counts: { status: string; label: string; value: number; color: string }[];
    total: number;
  };
}) {
  const { counts, total } = data;
  const radius = 42;
  const circ = 2 * Math.PI * radius;
  // Precompute each arc's length + start offset purely (no render-time mutation).
  const segments = counts.map((c, i) => {
    const before = counts.slice(0, i).reduce((sum, x) => sum + x.value, 0);
    return {
      ...c,
      dash: total ? (c.value / total) * circ : 0,
      offset: total ? (before / total) * circ : 0,
    };
  });

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardContent className="p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
          <PieChart className="h-4 w-4 text-primary" />
          Status breakdown
        </h2>
        {total === 0 ? (
          <p className="py-8 text-center text-xs text-muted-foreground">
            No posts yet — create one to see your status mix.
          </p>
        ) : (
          <div className="flex items-center gap-6">
            <div className="relative h-32 w-32 shrink-0">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="var(--muted)"
                  strokeWidth={14}
                />
                {segments.map((c) => (
                  <circle
                    key={c.status}
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={c.color}
                    strokeWidth={14}
                    strokeDasharray={`${c.dash} ${circ - c.dash}`}
                    strokeDashoffset={-c.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-foreground">{total}</span>
                <span className="text-[10px] text-muted-foreground">posts</span>
              </div>
            </div>
            <div className="flex-1 space-y-2">
              {counts.map((c) => (
                <div key={c.status} className="flex items-center gap-2 text-xs">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ background: c.color }}
                  />
                  <span className="text-muted-foreground">{c.label}</span>
                  <span className="ml-auto font-semibold text-foreground">
                    {c.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ─── Weekly Activity (CSS bars) ───
function WeeklyActivity({
  data,
}: {
  data: { days: { label: string; count: number }[]; max: number };
}) {
  const total = data.days.reduce((sum, d) => sum + d.count, 0);
  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardContent className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Activity className="h-4 w-4 text-teal" />
            This week&apos;s activity
          </h2>
          <span className="text-xs text-muted-foreground">{total} created</span>
        </div>
        <div className="flex h-28 items-end justify-between gap-2">
          {data.days.map((d, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div className="flex w-full flex-1 items-end">
                <div
                  className={`w-full rounded-t transition-all ${d.count ? "gradient-primary" : "bg-muted"}`}
                  style={{ height: d.count ? `${(d.count / data.max) * 100}%` : "6px" }}
                  title={`${d.count} post${d.count === 1 ? "" : "s"}`}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">{d.label}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Posts created in the last 7 days
        </p>
      </CardContent>
    </Card>
  );
}

// ─── Draft Card Component ───
function DraftCard({ post }: { post: Post }) {
  const statusConfig = STATUS_CONFIG[post.status];
  return (
    <Card className="group border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:border-border">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="outline"
                className={`text-[10px] font-semibold uppercase tracking-wider border-0 ${statusConfig.color}`}
              >
                <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${statusConfig.dotColor} inline-block`} />
                {statusConfig.label}
              </Badge>
              <Badge variant="secondary" className="text-[10px] font-medium">
                {FORMAT_LABELS[post.format]}
              </Badge>
            </div>
            <h3 className="font-semibold text-sm leading-snug text-foreground line-clamp-2 group-hover:text-primary transition-colors">
              {post.title || "Untitled Post"}
            </h3>
            <p className="text-xs text-muted-foreground line-clamp-1">
              {post.content}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2 shrink-0">
            <span className="text-[10px] text-muted-foreground">
              {formatRelativeTime(post.updatedAt)}
            </span>
            <Link
              href={`/editor/${post.id}`}
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className:
                  "h-7 text-xs opacity-0 transition-opacity group-hover:opacity-100",
              })}
            >
              Edit <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Dashboard Page ───
export default function DashboardPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchPosts() {
      setIsLoading(true);
      setError(null);
      try {
        const response = await postsApi.list();
        if (isMounted) setPosts(response.data);
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not connect to the backend. Make sure the server is running."
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchPosts();
    return () => { isMounted = false; };
  }, []);

  const stats = useMemo(() => {
    const drafts = posts.filter((p) => p.status === "DRAFT").length;
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);

    const scheduled = posts.filter(
      (p) =>
        p.status === "SCHEDULED" &&
        p.scheduledFor &&
        new Date(p.scheduledFor) >= weekStart &&
        new Date(p.scheduledFor) < weekEnd
    ).length;

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const published = posts.filter(
      (p) =>
        p.status === "PUBLISHED" &&
        p.publishedAt &&
        new Date(p.publishedAt) >= monthStart
    ).length;

    return { drafts, scheduled, published };
  }, [posts]);

  // Status mix for the breakdown donut (only non-empty statuses).
  const statusBreakdown = useMemo(() => {
    const order: PostStatus[] = [
      "DRAFT",
      "SCHEDULED",
      "PUBLISHED",
      "FAILED",
      "ARCHIVED",
    ];
    const colorVar: Record<string, string> = {
      DRAFT: "var(--amber)",
      SCHEDULED: "var(--indigo)",
      PUBLISHED: "var(--emerald)",
      FAILED: "var(--rose)",
      ARCHIVED: "var(--muted-foreground)",
    };
    const counts = order
      .map((status) => ({
        status,
        label: STATUS_CONFIG[status].label,
        value: posts.filter((p) => p.status === status).length,
        color: colorVar[status],
      }))
      .filter((x) => x.value > 0);
    const total = counts.reduce((sum, c) => sum + c.value, 0);
    return { counts, total };
  }, [posts]);

  // Posts created per day over the last 7 days.
  const weeklyActivity = useMemo(() => {
    const now = new Date();
    const days = Array.from({ length: 7 }, (_, idx) => {
      const start = new Date(now);
      start.setDate(now.getDate() - (6 - idx));
      start.setHours(0, 0, 0, 0);
      const end = new Date(start);
      end.setDate(start.getDate() + 1);
      const count = posts.filter((p) => {
        const t = new Date(p.createdAt).getTime();
        return t >= start.getTime() && t < end.getTime();
      }).length;
      return {
        label: start.toLocaleDateString("en-US", { weekday: "narrow" }),
        count,
      };
    });
    const max = Math.max(1, ...days.map((d) => d.count));
    return { days, max };
  }, [posts]);

  const recentDrafts = useMemo(
    () =>
      posts
        .filter((p) => p.status === "DRAFT" || p.status === "SCHEDULED")
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 5),
    [posts]
  );

  const upcomingPosts = useMemo(
    () =>
      posts
        .filter((p) => p.status === "SCHEDULED" && p.scheduledFor)
        .sort(
          (a, b) =>
            new Date(a.scheduledFor!).getTime() - new Date(b.scheduledFor!).getTime()
        )
        .slice(0, 5),
    [posts]
  );

  // Computed on the client only — the local hour differs from the server's,
  // so deriving it during render would cause a hydration mismatch.
  const [greeting, setGreeting] = useState("Welcome back");
  useEffect(() => setGreeting(getGreeting()), []);

  // The user's name comes from the backend profile, not a hardcoded value.
  const [userName, setUserName] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    userApi
      .me()
      .then(({ data }) => active && setUserName(data.name?.trim() || null))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        title={`${greeting}${userName ? `, ${userName}` : ""} 👋`}
        subtitle="Here's your content overview for today"
        actions={
          <>
            <Link
              href="/editor"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "h-9",
              })}
            >
              <Send className="mr-2 h-4 w-4" />
              Quick Publish
            </Link>
            <Link
              href="/posts/new"
              className={buttonVariants({
                size: "sm",
                className:
                  "h-9 gradient-primary border-0 text-white shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/40",
              })}
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Generate Post
            </Link>
          </>
        }
      />

      <PageBody className="space-y-8">
      {/* ─── Error Alert ─── */}
      {error && (
        <Card className="border-rose/30 bg-rose/5">
          <CardContent className="flex items-center gap-3 p-4">
            <AlertCircle className="h-5 w-5 text-rose shrink-0" />
            <div>
              <p className="text-sm font-medium text-rose">Connection Error</p>
              <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ─── Stats Row ─── */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <StatCard
            title="Drafts Ready"
            value={stats.drafts}
            icon={FileText}
            accent="bg-amber/15 text-amber"
          />
          <StatCard
            title="Scheduled This Week"
            value={stats.scheduled}
            icon={CalendarClock}
            accent="bg-indigo/15 text-indigo"
          />
          <StatCard
            title="Published This Month"
            value={stats.published}
            icon={CheckCircle2}
            accent="bg-emerald/15 text-emerald"
          />
        </div>
      )}

      {/* ─── Insight charts ─── */}
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-48 rounded-xl" />
          <Skeleton className="h-48 rounded-xl" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <StatusBreakdown data={statusBreakdown} />
          <WeeklyActivity data={weeklyActivity} />
        </div>
      )}

      {/* ─── Content Grid ─── */}
      <div className="grid gap-6 lg:grid-cols-5">
        {/* Recent Drafts (3 cols) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Zap className="h-4 w-4 text-amber" />
              Recent Drafts
            </h2>
            <Link
              href="/editor"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "text-xs text-muted-foreground",
              })}
            >
              View all <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {isLoading ? (
              [1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)
            ) : recentDrafts.length > 0 ? (
              recentDrafts.map((post) => <DraftCard key={post.id} post={post} />)
            ) : (
              <Card className="border-dashed border-border/50 bg-card/40">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 mb-3">
                    <Plus className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-sm font-semibold text-foreground mb-1">
                    No posts yet
                  </h3>
                  <p className="text-xs text-muted-foreground max-w-xs mb-3">
                    Generate your first AI-powered LinkedIn post to get started
                  </p>
                  <Link
                    href="/posts/new"
                    className={buttonVariants({
                      size: "sm",
                      className: "gradient-primary text-white border-0",
                    })}
                  >
                    <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                    Generate Post
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Upcoming Posts (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-indigo" />
              Upcoming Posts
            </h2>
            <Link
              href="/calendar"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
                className: "text-xs text-muted-foreground",
              })}
            >
              Calendar <ArrowRight className="ml-1 h-3 w-3" />
            </Link>
          </div>
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="p-4 space-y-3">
                  {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
                </div>
              ) : upcomingPosts.length > 0 ? (
                upcomingPosts.map((post, index) => {
                  const statusConfig = STATUS_CONFIG[post.status];
                  const schedDate = new Date(post.scheduledFor!);
                  return (
                    <div key={post.id}>
                      <Link
                        href={`/editor/${post.id}`}
                        className="flex items-center gap-4 p-4 hover:bg-accent/50 transition-colors group"
                      >
                        <div className="flex flex-col items-center shrink-0 min-w-[52px]">
                          <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                            {schedDate.toLocaleDateString("en-US", {
                              weekday: "short",
                              month: "short",
                              day: "numeric",
                            })}
                          </span>
                          <span className="text-xs font-medium text-foreground">
                            {schedDate.toLocaleTimeString("en-US", {
                              hour: "numeric",
                              minute: "2-digit",
                              hour12: true,
                            })}
                          </span>
                        </div>
                        <Separator orientation="vertical" className="h-10" />
                        <div className="flex-1 min-w-0 space-y-1">
                          <p className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                            {post.title || "Untitled Post"}
                          </p>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-[10px]">
                              {FORMAT_LABELS[post.format]}
                            </Badge>
                            <Badge
                              variant="outline"
                              className={`text-[10px] border-0 ${statusConfig.color}`}
                            >
                              {statusConfig.label}
                            </Badge>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </Link>
                      {index < upcomingPosts.length - 1 && <Separator />}
                    </div>
                  );
                })
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <CalendarClock className="h-8 w-8 text-muted-foreground/40 mb-2" />
                  <p className="text-xs text-muted-foreground">
                    No scheduled posts yet
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
      </PageBody>
    </div>
  );
}
