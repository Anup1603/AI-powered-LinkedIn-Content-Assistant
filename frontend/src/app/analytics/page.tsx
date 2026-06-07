"use client";

import {
  BarChart3,
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  Repeat2,
  Plus,
  ArrowUpRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const MOCK_SUMMARY = {
  totalPosts: 12,
  totalImpressions: 14520,
  totalLikes: 342,
  totalComments: 87,
  totalReposts: 23,
  avgEngagement: 3.1,
};

const MOCK_TOP_POSTS = [
  {
    id: "p1",
    title: "Why AI won't replace developers",
    impressions: 4230,
    likes: 128,
    comments: 34,
    reposts: 12,
    engagement: 4.1,
  },
  {
    id: "p2",
    title: "5 lessons from building a content platform",
    impressions: 3180,
    likes: 89,
    comments: 22,
    reposts: 6,
    engagement: 3.7,
  },
  {
    id: "p3",
    title: "The hidden cost of not having a personal brand",
    impressions: 2940,
    likes: 76,
    comments: 18,
    reposts: 3,
    engagement: 3.3,
  },
];

const PILLAR_PERFORMANCE = [
  { pillar: "AI/ML", posts: 5, avgEngagement: 3.8, trend: "+12%" },
  { pillar: "Career Growth", posts: 4, avgEngagement: 3.2, trend: "+8%" },
  { pillar: "Building in Public", posts: 3, avgEngagement: 2.9, trend: "+5%" },
];

function MetricCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="border-border/50 bg-card/80">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className={`h-9 w-9 rounded-lg flex items-center justify-center ${color}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-lg font-bold">{typeof value === "number" ? value.toLocaleString() : value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AnalyticsPage() {
  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-6xl mx-auto">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BarChart3 className="h-6 w-6 text-primary" />
            Analytics
          </h1>
          <p className="text-sm text-muted-foreground">
            Track your content performance (manual entry)
          </p>
        </div>
        <Button size="sm" className="h-8 gradient-primary text-white border-0">
          <Plus className="mr-1.5 h-3.5 w-3.5" />
          Add Metrics
        </Button>
      </div>

      {/* ─── Metric Cards ─── */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
        <MetricCard title="Impressions" value={MOCK_SUMMARY.totalImpressions} icon={Eye} color="bg-indigo/15 text-indigo" />
        <MetricCard title="Likes" value={MOCK_SUMMARY.totalLikes} icon={Heart} color="bg-rose/15 text-rose" />
        <MetricCard title="Comments" value={MOCK_SUMMARY.totalComments} icon={MessageCircle} color="bg-teal/15 text-teal" />
        <MetricCard title="Reposts" value={MOCK_SUMMARY.totalReposts} icon={Repeat2} color="bg-amber/15 text-amber" />
        <MetricCard title="Avg. Engagement" value={`${MOCK_SUMMARY.avgEngagement}%`} icon={TrendingUp} color="bg-emerald/15 text-emerald" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* ─── Top Posts ─── */}
        <Card className="border-border/50 bg-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Top Performing Posts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_TOP_POSTS.map((post, index) => (
              <div key={post.id} className="flex items-start gap-3 p-3 rounded-lg bg-background/50 border border-border/30">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary text-[10px] font-bold mt-0.5">
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{post.title}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Eye className="h-2.5 w-2.5" /> {post.impressions.toLocaleString()}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Heart className="h-2.5 w-2.5" /> {post.likes}
                    </span>
                    <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                      <MessageCircle className="h-2.5 w-2.5" /> {post.comments}
                    </span>
                  </div>
                </div>
                <Badge variant="outline" className="text-[10px] border-emerald/30 text-emerald shrink-0">
                  <ArrowUpRight className="mr-0.5 h-2.5 w-2.5" />
                  {post.engagement}%
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* ─── Content Pillar Performance ─── */}
        <Card className="border-border/50 bg-card/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Content Pillar Performance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {PILLAR_PERFORMANCE.map((pillar) => (
              <div key={pillar.pillar} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{pillar.pillar}</span>
                    <Badge variant="secondary" className="text-[9px]">
                      {pillar.posts} posts
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-emerald">{pillar.trend}</span>
                    <span className="text-sm font-semibold">{pillar.avgEngagement}%</span>
                  </div>
                </div>
                <Progress value={pillar.avgEngagement * 20} className="h-1.5" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
