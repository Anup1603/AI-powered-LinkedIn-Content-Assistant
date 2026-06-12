"use client";

import { Info, CalendarClock, CheckCircle2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PublishingSettingsPage() {
  return (
    <div className="space-y-6">
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Publishing</CardTitle>
          <CardDescription>How scheduling and publishing work today.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-background/50 p-3">
            <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-indigo" />
            <p className="text-xs text-muted-foreground">
              <span className="text-foreground">Scheduling </span> sets a date &amp;
              time on a post. When that time passes, the app marks it{" "}
              <span className="text-foreground">Published</span> automatically.
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-border/40 bg-background/50 p-3">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald" />
            <p className="text-xs text-muted-foreground">
              <span className="text-foreground">Publishing</span> stays
              user-controlled: copy the post to LinkedIn yourself, then confirm it
              with “Mark Published”.
            </p>
          </div>
          <div className="flex items-start gap-3 rounded-lg border border-primary/10 bg-primary/5 p-3">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <p className="text-xs text-muted-foreground">
              Automated reminders and a scheduled-publish worker are planned next.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
