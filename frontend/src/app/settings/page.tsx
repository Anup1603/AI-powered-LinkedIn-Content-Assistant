"use client";

import { useEffect, useState } from "react";
import {
  BrainCircuit,
  CalendarClock,
  DollarSign,
  Info,
  Palette,
  Save,
  Settings,
  Shield,
  SunMoon,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LinkedInMark } from "@/components/shared/linkedin-mark";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { brandProfileApi } from "@/lib/api/brand-profile";
import { linkedinApi, type LinkedInAccount } from "@/lib/api/linkedin";
import { analyticsApi } from "@/lib/api/analytics";

const AI_GENERATION_BUDGET = 500;

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [brandColor, setBrandColor] = useState("#6366f1");
  const [logoUrl, setLogoUrl] = useState("");
  const [linkedin, setLinkedin] = useState<LinkedInAccount | null>(null);
  const [aiCallCount, setAiCallCount] = useState<number | null>(null);

  // Load real settings data from the backend.
  useEffect(() => {
    let active = true;

    brandProfileApi
      .get()
      .then(({ data }) => {
        if (!active) return;
        if (data.brandColors?.[0]) setBrandColor(data.brandColors[0]);
        if (data.logoUrl) setLogoUrl(data.logoUrl);
      })
      .catch(() => undefined);

    linkedinApi
      .getConnection()
      .then(({ data }) => active && setLinkedin(data))
      .catch(() => undefined);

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

  const handleSaveBrand = async () => {
    setIsSaving(true);
    try {
      await brandProfileApi.update({
        brandColors: [brandColor],
        logoUrl: logoUrl || undefined,
      });
      toast.success("Brand kit saved.");
    } catch {
      toast.error("Failed to save. Is the backend running?");
    } finally {
      setIsSaving(false);
    }
  };

  const aiUsagePct =
    aiCallCount === null ? 0 : Math.min(100, (aiCallCount / AI_GENERATION_BUDGET) * 100);

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" />
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Appearance, LinkedIn publishing, AI configuration, and brand controls
          </p>
        </div>
      </div>

      <Tabs defaultValue="appearance" className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-card p-1 sm:grid-cols-4 lg:grid-cols-5">
          <TabsTrigger value="appearance" className="gap-2 text-xs sm:text-sm">
            <SunMoon className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="linkedin" className="gap-2 text-xs sm:text-sm">
            <Shield className="h-4 w-4" />
            LinkedIn
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-2 text-xs sm:text-sm">
            <BrainCircuit className="h-4 w-4" />
            AI Provider
          </TabsTrigger>
          <TabsTrigger value="brand" className="gap-2 text-xs sm:text-sm">
            <Palette className="h-4 w-4" />
            Brand Kit
          </TabsTrigger>
          <TabsTrigger value="publishing" className="gap-2 text-xs sm:text-sm">
            <CalendarClock className="h-4 w-4" />
            Publishing
          </TabsTrigger>
        </TabsList>

        {/* ─── Appearance ─── */}
        <TabsContent value="appearance" className="mt-6 space-y-6">
          <Card className="border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="text-lg">Theme</CardTitle>
              <CardDescription>
                Choose Light, Dark, or follow your system preference.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              <div>
                <Label>Color theme</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  System matches your OS appearance automatically.
                </p>
              </div>
              <ThemeToggle variant="full" />
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── LinkedIn ─── */}
        <TabsContent value="linkedin" className="mt-6 space-y-6">
          <Card className="border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="text-lg">LinkedIn Connection</CardTitle>
              <CardDescription>
                How drafts reach LinkedIn. Direct API publishing arrives in a
                later phase.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-start justify-between gap-4 rounded-xl border border-amber/20 bg-amber/5 p-4">
                <div className="flex items-center gap-4">
                  <LinkedInMark className="h-10 w-10 text-base" />
                  <div>
                    <p className="text-sm font-medium">
                      Manual publishing mode (Phase 1)
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {linkedin?.message ??
                        "Copy your finished post and publish it on LinkedIn yourself, then mark it as published."}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" disabled>
                  Connect
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Require confirmation before publish</Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    The app can schedule drafts, but final publishing stays
                    user-controlled.
                  </p>
                </div>
                <Switch defaultChecked disabled />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── AI Provider ─── */}
        <TabsContent value="ai" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card className="border-border/50 bg-card/80">
              <CardHeader>
                <CardTitle className="text-lg">Provider Configuration</CardTitle>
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
                <div className="flex items-start gap-3 rounded-lg bg-primary/5 border border-primary/10 p-3">
                  <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground">
                    The API key lives in the backend{" "}
                    <code className="text-foreground">.env</code> file. In-app
                    provider switching and personal keys are planned for a later
                    phase.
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
                      {aiCallCount === null ? "—" : aiCallCount} /{" "}
                      {AI_GENERATION_BUDGET}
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
        </TabsContent>

        {/* ─── Brand Kit ─── */}
        <TabsContent value="brand" className="mt-6 space-y-6">
          <Card className="border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="text-lg">Brand Kit</CardTitle>
              <CardDescription>
                Shared colors and assets used by generated visuals.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Primary Brand Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandColor}
                    onChange={(event) => setBrandColor(event.target.value)}
                    className="h-9 w-9 rounded-md border border-border/50 bg-transparent"
                  />
                  <Input
                    value={brandColor}
                    onChange={(event) => setBrandColor(event.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Logo URL</Label>
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Upload className="mr-2 h-4 w-4" />
                  Upload (coming soon)
                </Button>
                <Input
                  value={logoUrl}
                  onChange={(event) => setLogoUrl(event.target.value)}
                  placeholder="https://…/logo.png"
                />
              </div>
              <div className="sm:col-span-2">
                <Button
                  onClick={handleSaveBrand}
                  disabled={isSaving}
                  className="gradient-primary border-0 text-white"
                >
                  <Save className="mr-2 h-4 w-4" />
                  {isSaving ? "Saving..." : "Save Brand Kit"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── Publishing ─── */}
        <TabsContent value="publishing" className="mt-6 space-y-6">
          <Card className="border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="text-lg">Publishing Defaults</CardTitle>
              <CardDescription>
                Preferences for scheduling and reminders.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Preferred publishing time</Label>
                  <Input type="time" defaultValue="09:30" />
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Input defaultValue="Asia/Kolkata" />
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-lg bg-primary/5 border border-primary/10 p-3">
                <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">
                  Publishing preferences are display-only in Phase 1 — automated
                  reminders and scheduled-publish workers are planned next.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
