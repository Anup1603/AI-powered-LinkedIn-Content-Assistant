"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  Repeat2,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ComingSoon } from "@/components/shared/coming-soon";
import { analyticsApi } from "@/lib/api/analytics";

interface AnalyticsSummary {
  totalPosts: number;
  totalImpressions: number;
  totalLikes: number;
  totalComments: number;
  totalReposts: number;
  avgEngagement: number;
}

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
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    async function fetchSummary() {
      setIsLoading(true);
      try {
        const response = await analyticsApi.summary();
        if (isMounted) setSummary(response.data as AnalyticsSummary);
      } catch {
        // Summary not available yet, show zeros
        if (isMounted) {
          setSummary({
            totalPosts: 0,
            totalImpressions: 0,
            totalLikes: 0,
            totalComments: 0,
            totalReposts: 0,
            avgEngagement: 0,
          });
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchSummary();
    return () => { isMounted = false; };
  }, []);

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto">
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
      {isLoading ? (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-20 rounded-xl" />)}
        </div>
      ) : summary ? (
        <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
          <MetricCard title="Impressions" value={summary.totalImpressions} icon={Eye} color="bg-indigo/15 text-indigo" />
          <MetricCard title="Likes" value={summary.totalLikes} icon={Heart} color="bg-rose/15 text-rose" />
          <MetricCard title="Comments" value={summary.totalComments} icon={MessageCircle} color="bg-teal/15 text-teal" />
          <MetricCard title="Reposts" value={summary.totalReposts} icon={Repeat2} color="bg-amber/15 text-amber" />
          <MetricCard title="Avg. Engagement" value={`${summary.avgEngagement}%`} icon={TrendingUp} color="bg-emerald/15 text-emerald" />
        </div>
      ) : null}

      {/* ─── Charts — Coming Soon ─── */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ComingSoon
          feature="Performance Charts"
          description="Interactive charts showing post performance trends over time, engagement rates, and content pillar analysis are being developed."
        />
        <ComingSoon
          feature="Content Pillar Breakdown"
          description="Visual breakdown of which content pillars drive the most engagement, with AI-powered recommendations for improvement."
        />
      </div>

      {/* ─── Manual Metrics Entry — Coming Soon ─── */}
      <ComingSoon
        feature="Metrics Entry Form"
        description="A streamlined form to manually enter LinkedIn post metrics (impressions, likes, comments, reposts) when API-based tracking is not available."
      />
    </div>
  );
}
