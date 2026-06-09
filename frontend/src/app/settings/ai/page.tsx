"use client";

import { useEffect, useState } from "react";
import { Info, DollarSign } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { analyticsApi } from "@/lib/api/analytics";

const AI_GENERATION_BUDGET = 500;

export default function AiSettingsPage() {
  const [aiCallCount, setAiCallCount] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    analyticsApi
      .summary()
      .then(({ data }) => {
        if (!active) return;
        const usage = (data as { aiUsage?: unknown[] })?.aiUsage;
        if (Array.isArray(usage)) setAiCallCount(usage.length);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const aiUsagePct =
    aiCallCount === null
      ? 0
      : Math.min(100, (aiCallCount / AI_GENERATION_BUDGET) * 100);

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Provider configuration</CardTitle>
          <CardDescription>
            The active model provider is configured on the server.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between rounded-lg border border-border/40 bg-background/50 p-3">
            <span className="text-sm">Active provider</span>
            <span className="text-sm font-medium">Google Gemini</span>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border/40 bg-background/50 p-3">
            <span className="text-sm">Model</span>
            <span className="text-sm font-medium">gemini-2.5-flash</span>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-primary/10 bg-primary/5 p-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="text-xs text-muted-foreground">
              The API key lives in the backend{" "}
              <code className="text-foreground">.env</code> file. In-app provider
              switching and personal keys are planned for a later phase.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Usage</CardTitle>
          <CardDescription>AI calls recorded this workspace.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>AI generations</span>
              <span className="font-medium">
                {aiCallCount === null ? "—" : aiCallCount} / {AI_GENERATION_BUDGET}
              </span>
            </div>
            <Progress value={aiUsagePct} className="h-2" />
          </div>
          <Separator />
          <div className="flex items-center gap-3 rounded-lg bg-background/50 p-3">
            <DollarSign className="h-4 w-4 text-emerald" />
            <p className="text-xs text-muted-foreground">
              Token usage is logged per request for cost tracking.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
