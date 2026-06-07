"use client";

import { useState } from "react";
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
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { STATUS_CONFIG, FORMAT_LABELS } from "@/lib/constants";
import type { Post, PostStatus, PostFormat } from "@/lib/constants";

// ─── Mock data for the MVP (replaced by API calls later) ───
const MOCK_STATS = {
  draftsReady: 3,
  scheduledThisWeek: 5,
  publishedThisMonth: 12,
};

const MOCK_RECENT_DRAFTS: Post[] = [
  {
    id: "1",
    userId: "user-1",
    title: "Why AI won't replace developers — it'll make them 10x faster",
    format: "THOUGHT_LEADERSHIP" as PostFormat,
    tone: "FOUNDER",
    status: "DRAFT" as PostStatus,
    content: "The debate about AI replacing developers misses the point entirely...",
    scheduledFor: null,
    publishedAt: null,
    linkedinPostUrn: null,
    createdAt: "2026-06-07T17:30:00.000Z",
    updatedAt: "2026-06-07T17:30:00.000Z",
  },
  {
    id: "2",
    userId: "user-1",
    title: "5 lessons from building a content platform in 2026",
    format: "STORYTELLING" as PostFormat,
    tone: "CASUAL",
    status: "SCHEDULED" as PostStatus,
    content: "When I started building this platform, I thought it would take a week...",
    scheduledFor: "2026-06-08T04:00:00.000Z",
    publishedAt: null,
    linkedinPostUrn: null,
    createdAt: "2026-06-07T14:30:00.000Z",
    updatedAt: "2026-06-07T18:30:00.000Z",
  },
  {
    id: "3",
    userId: "user-1",
    title: "The hidden cost of not having a personal brand",
    format: "EDUCATIONAL" as PostFormat,
    tone: "PROFESSIONAL",
    status: "DRAFT" as PostStatus,
    content: "Most professionals underestimate the ROI of consistent LinkedIn presence...",
    scheduledFor: null,
    publishedAt: null,
    linkedinPostUrn: null,
    createdAt: "2026-06-07T11:30:00.000Z",
    updatedAt: "2026-06-07T15:30:00.000Z",
  },
];

const MOCK_UPCOMING = [
  {
    id: "u1",
    title: "Founder lesson: Why I chose NestJS over Express",
    dateLabel: "Mon, Jun 8",
    timeLabel: "9:30 AM",
    format: "STORYTELLING" as PostFormat,
    status: "SCHEDULED" as PostStatus,
  },
  {
    id: "u2",
    title: "Educational carousel: AI tools for LinkedIn creators",
    dateLabel: "Wed, Jun 10",
    timeLabel: "8:00 AM",
    format: "EDUCATIONAL" as PostFormat,
    status: "SCHEDULED" as PostStatus,
  },
  {
    id: "u3",
    title: "Announcing LinkedIn AI Studio beta launch",
    dateLabel: "Fri, Jun 12",
    timeLabel: "11:00 AM",
    format: "ANNOUNCEMENT" as PostFormat,
    status: "DRAFT" as PostStatus,
  },
];

function formatRelativeTime(dateStr: string) {
  const labels: Record<string, string> = {
    "2026-06-07T17:30:00.000Z": "2h ago",
    "2026-06-07T18:30:00.000Z": "1h ago",
    "2026-06-07T15:30:00.000Z": "4h ago",
  };

  return labels[dateStr] ?? "Recently";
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
  const [isLoading] = useState(false);
  const greeting = "Good evening";

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* ─── Header ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            {greeting}, Anup 👋
          </h1>
          <p className="text-sm text-muted-foreground">
            Here&apos;s your content overview for today
          </p>
        </div>
        <div className="flex items-center gap-3">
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
            href="/generate"
            className={buttonVariants({
              size: "sm",
              className:
                "h-9 gradient-primary border-0 text-white shadow-lg shadow-primary/25 transition-shadow hover:shadow-primary/40",
            })}
          >
            <Sparkles className="mr-2 h-4 w-4" />
            Generate Post
          </Link>
        </div>
      </div>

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
            value={MOCK_STATS.draftsReady}
            icon={FileText}
            accent="bg-amber/15 text-amber"
            trend="+2 this week"
          />
          <StatCard
            title="Scheduled This Week"
            value={MOCK_STATS.scheduledThisWeek}
            icon={CalendarClock}
            accent="bg-indigo/15 text-indigo"
          />
          <StatCard
            title="Published This Month"
            value={MOCK_STATS.publishedThisMonth}
            icon={CheckCircle2}
            accent="bg-emerald/15 text-emerald"
            trend="+8% vs last month"
          />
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
            {isLoading
              ? [1, 2, 3].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)
              : MOCK_RECENT_DRAFTS.map((post) => <DraftCard key={post.id} post={post} />)
            }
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
              {MOCK_UPCOMING.map((item, index) => {
                const statusConfig = STATUS_CONFIG[item.status];
                return (
                  <div key={item.id}>
                    <Link
                      href={`/editor/${item.id}`}
                      className="flex items-center gap-4 p-4 hover:bg-accent/50 transition-colors group"
                    >
                      <div className="flex flex-col items-center shrink-0 min-w-[52px]">
                        <span className="text-[10px] font-semibold uppercase text-muted-foreground">
                          {item.dateLabel}
                        </span>
                        <span className="text-xs font-medium text-foreground">
                          {item.timeLabel}
                        </span>
                      </div>
                      <Separator orientation="vertical" className="h-10" />
                      <div className="flex-1 min-w-0 space-y-1">
                        <p className="text-sm font-medium text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                          {item.title}
                        </p>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-[10px]">
                            {FORMAT_LABELS[item.format]}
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
                    {index < MOCK_UPCOMING.length - 1 && <Separator />}
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
