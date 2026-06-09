"use client";

import { useEffect, useState } from "react";
import { Save, Loader2, Upload } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { brandProfileApi } from "@/lib/api/brand-profile";

export default function BrandSettingsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [brandColor, setBrandColor] = useState("#6366f1");
  const [logoUrl, setLogoUrl] = useState("");
  const [headline, setHeadline] = useState("");
  const [audience, setAudience] = useState("");
  const [pillars, setPillars] = useState("");
  const [voiceRules, setVoiceRules] = useState("");
  const [avoidRules, setAvoidRules] = useState("");

  useEffect(() => {
    let active = true;
    brandProfileApi
      .get()
      .then(({ data }) => {
        if (!active) return;
        if (data.brandColors?.[0]) setBrandColor(data.brandColors[0]);
        setLogoUrl(data.logoUrl ?? "");
        setHeadline(data.headline ?? "");
        setAudience(data.audience ?? "");
        setPillars((data.contentPillars ?? []).join(", "));
        setVoiceRules(data.voiceRules ?? "");
        setAvoidRules(data.avoidRules ?? "");
      })
      .catch(() => undefined)
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await brandProfileApi.update({
        brandColors: [brandColor],
        logoUrl: logoUrl || undefined,
        headline,
        audience,
        contentPillars: pillars
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        voiceRules,
        avoidRules,
      });
      toast.success("Brand saved.");
    } catch {
      toast.error("Failed to save. Is the backend running?");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Brand kit */}
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Brand kit</CardTitle>
          <CardDescription>
            Colors and assets used by generated visuals (Visual Studio).
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Primary brand color</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                className="h-9 w-9 cursor-pointer rounded-md border border-border/50 bg-transparent"
                aria-label="Primary brand color"
              />
              <Input value={brandColor} onChange={(e) => setBrandColor(e.target.value)} />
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
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://…/logo.png"
            />
          </div>
        </CardContent>
      </Card>

      {/* Brand profile */}
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Brand profile</CardTitle>
          <CardDescription>
            Your voice and audience — used to ground AI-generated posts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Headline</Label>
              <Input value={headline} onChange={(e) => setHeadline(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Target audience</Label>
              <Input value={audience} onChange={(e) => setAudience(e.target.value)} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Content pillars (comma-separated)</Label>
            <Input
              value={pillars}
              onChange={(e) => setPillars(e.target.value)}
              placeholder="Leadership, AI, Startups"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Voice rules</Label>
              <Textarea
                value={voiceRules}
                onChange={(e) => setVoiceRules(e.target.value)}
                className="min-h-20"
              />
            </div>
            <div className="space-y-2">
              <Label>Avoid rules</Label>
              <Textarea
                value={avoidRules}
                onChange={(e) => setAvoidRules(e.target.value)}
                className="min-h-20"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div>
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="gradient-primary border-0 text-white"
        >
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          {isSaving ? "Saving..." : "Save brand"}
        </Button>
      </div>
    </div>
  );
}
