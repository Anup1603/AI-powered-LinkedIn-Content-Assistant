"use client";

import { useEffect, useState } from "react";
import { User, Mail, Loader2, Download, ShieldAlert } from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { EditActions } from "@/components/settings/edit-actions";
import { userApi, type UserProfile } from "@/lib/api/user";
import { postsApi } from "@/lib/api/posts";
import { knowledgeApi } from "@/lib/api/knowledge";
import { brandProfileApi } from "@/lib/api/brand-profile";

export default function AccountSettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data } = await userApi.me();
        if (!active) return;
        setProfile(data);
        setName(data.name ?? "");
      } catch {
        if (active) toast.error("Couldn't load your profile.");
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const cancelEdit = () => {
    setName(profile?.name ?? "");
    setIsEditing(false);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { data } = await userApi.update({ name: name.trim() || undefined });
      setProfile(data);
      setName(data.name ?? "");
      setIsEditing(false);
      toast.success("Profile updated.");
    } catch {
      toast.error("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const [posts, knowledge, brand] = await Promise.allSettled([
        postsApi.list(),
        knowledgeApi.list(),
        brandProfileApi.get(),
      ]);
      const bundle = {
        exportedAt: new Date().toISOString(),
        profile,
        posts: posts.status === "fulfilled" ? posts.value.data : [],
        knowledgeSources:
          knowledge.status === "fulfilled" ? knowledge.value.data : [],
        brandProfile: brand.status === "fulfilled" ? brand.value.data : null,
      };
      const blob = new Blob([JSON.stringify(bundle, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "linkedin-ai-studio-export.json";
      link.click();
      URL.revokeObjectURL(url);
      toast.success("Your data has been exported.");
    } catch {
      toast.error("Export failed. Is the backend running?");
    } finally {
      setIsExporting(false);
    }
  };

  const dirty = (profile?.name ?? "") !== name.trim();
  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div className="space-y-6">
      {/* Profile */}
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Profile</CardTitle>
          <CardDescription>Your name and account email.</CardDescription>
          {!isLoading && (
            <CardAction>
              <EditActions
                isEditing={isEditing}
                isSaving={isSaving}
                onEdit={() => setIsEditing(true)}
                onCancel={cancelEdit}
                onSave={handleSave}
                canSave={dirty}
              />
            </CardAction>
          )}
        </CardHeader>
        <CardContent className="space-y-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">Display name</Label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      disabled={!isEditing}
                      className="pl-9"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      id="email"
                      value={profile?.email ?? ""}
                      disabled
                      className="pl-9"
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    Email changes arrive with accounts &amp; sign-in (later
                    phase).
                  </p>
                </div>
              </div>
              {memberSince && (
                <p className="text-xs text-muted-foreground">
                  Member since {memberSince}
                </p>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Data & privacy */}
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Data &amp; privacy</CardTitle>
          <CardDescription>
            Export everything you&apos;ve created in this workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-border/40 bg-background/50 p-4">
            <div>
              <p className="text-sm font-medium">Export my data</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Download your posts, knowledge sources, and brand profile as
                JSON.
              </p>
            </div>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={isExporting}
            >
              {isExporting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Download />
              )}
              Export
            </Button>
          </div>
          <div className="flex items-start gap-3 rounded-xl border border-rose/20 bg-rose/5 p-4">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose" />
            <div>
              <p className="text-sm font-medium">Delete all data</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Permanently removing your account and content arrives with
                authentication. For now, export above keeps a backup.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
