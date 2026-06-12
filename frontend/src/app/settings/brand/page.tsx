"use client";

import { useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardAction,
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
import { EditActions } from "@/components/settings/edit-actions";
import { brandProfileApi } from "@/lib/api/brand-profile";

interface Snapshot {
  brandColor: string;
  logoUrl: string;
  headline: string;
  audience: string;
  pillars: string;
  voiceRules: string;
  avoidRules: string;
}

export default function BrandSettingsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [brandColor, setBrandColor] = useState("#6366f1");
  const [logoUrl, setLogoUrl] = useState("");
  const [headline, setHeadline] = useState("");
  const [audience, setAudience] = useState("");
  const [pillars, setPillars] = useState("");
  const [voiceRules, setVoiceRules] = useState("");
  const [avoidRules, setAvoidRules] = useState("");
  // Snapshot of values when editing started — in state so the dirty check can
  // read it during render (a ref can't be read during render).
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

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
      .catch(() => toast.error("Couldn't load your brand profile."))
      .finally(() => active && setIsLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const startEdit = () => {
    setSnapshot({
      brandColor,
      logoUrl,
      headline,
      audience,
      pillars,
      voiceRules,
      avoidRules,
    });
    setIsEditing(true);
  };

  const cancelEdit = () => {
    const s = snapshot;
    if (s) {
      setBrandColor(s.brandColor);
      setLogoUrl(s.logoUrl);
      setHeadline(s.headline);
      setAudience(s.audience);
      setPillars(s.pillars);
      setVoiceRules(s.voiceRules);
      setAvoidRules(s.avoidRules);
    }
    setIsEditing(false);
  };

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
      setIsEditing(false);
      toast.success("Brand saved.");
    } catch {
      toast.error("Failed to save. Is the backend running?");
    } finally {
      setIsSaving(false);
    }
  };

  // Save is only enabled once something actually changed vs. the snapshot
  // captured when editing started.
  const snap = snapshot;
  const dirty =
    !!snap &&
    (snap.brandColor !== brandColor ||
      snap.logoUrl !== logoUrl ||
      snap.headline !== headline ||
      snap.audience !== audience ||
      snap.pillars !== pillars ||
      snap.voiceRules !== voiceRules ||
      snap.avoidRules !== avoidRules);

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
          <CardAction>
            <EditActions
              isEditing={isEditing}
              isSaving={isSaving}
              onEdit={startEdit}
              onCancel={cancelEdit}
              onSave={handleSave}
              canSave={dirty}
              saveLabel="Save brand"
            />
          </CardAction>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>Primary brand color</Label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                disabled={!isEditing}
                className="h-9 w-9 cursor-pointer rounded-md border border-border/50 bg-transparent disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Primary brand color"
              />
              <Input
                value={brandColor}
                onChange={(e) => setBrandColor(e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Logo URL</Label>
            <Button variant="outline" className="w-full justify-start" disabled>
              <Upload />
              Upload (coming soon)
            </Button>
            <Input
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://…/logo.png"
              disabled={!isEditing}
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
              <Input
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                disabled={!isEditing}
              />
            </div>
            <div className="space-y-2">
              <Label>Target audience</Label>
              <Input
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
                disabled={!isEditing}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Content pillars (comma-separated)</Label>
            <Input
              value={pillars}
              onChange={(e) => setPillars(e.target.value)}
              placeholder="Leadership, AI, Startups"
              disabled={!isEditing}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Voice rules</Label>
              <Textarea
                value={voiceRules}
                onChange={(e) => setVoiceRules(e.target.value)}
                disabled={!isEditing}
                className="min-h-20"
              />
            </div>
            <div className="space-y-2">
              <Label>Avoid rules</Label>
              <Textarea
                value={avoidRules}
                onChange={(e) => setAvoidRules(e.target.value)}
                disabled={!isEditing}
                className="min-h-20"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
