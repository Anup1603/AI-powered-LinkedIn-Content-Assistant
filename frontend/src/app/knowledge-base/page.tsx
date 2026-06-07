"use client";

import { useState } from "react";
import {
  BookOpen,
  Plus,
  FileText,
  Briefcase,
  Newspaper,
  StickyNote,
  Edit,
  Trash2,
  Eye,
  Loader2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Clock,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SOURCE_TYPE_LABELS } from "@/lib/constants";
import type { KnowledgeSourceType } from "@/lib/constants";

const SOURCE_ICONS: Record<KnowledgeSourceType, React.ElementType> = {
  RESUME: FileText,
  PORTFOLIO: Briefcase,
  BLOG: Newspaper,
  COMPANY_INFO: Briefcase,
  NOTES: StickyNote,
  ARTICLE: Newspaper,
  DOCUMENT: FileText,
};

const MOCK_PROFILE = {
  headline: "Full-Stack Developer & AI Enthusiast",
  audience: "Tech professionals, founders, developers",
  pillars: ["AI/ML", "Web Development", "Career Growth", "Building in Public"],
  voiceRules: "Professional yet approachable. Share real experiences and lessons. Avoid jargon. Be specific with numbers and results.",
  avoidRules: "No engagement bait, no fake testimonials, no invented metrics.",
};

interface MockSource {
  id: string;
  title: string;
  type: KnowledgeSourceType;
  status: "READY" | "PENDING" | "PROCESSING" | "FAILED";
  createdAt: string;
}

const MOCK_SOURCES: MockSource[] = [
  { id: "s1", title: "Resume 2026", type: "RESUME", status: "READY", createdAt: "2 days ago" },
  { id: "s2", title: "Portfolio Notes", type: "NOTES", status: "READY", createdAt: "5 days ago" },
  { id: "s3", title: "Company Info", type: "COMPANY_INFO", status: "PENDING", createdAt: "1 week ago" },
  { id: "s4", title: "Blog Articles", type: "BLOG", status: "PROCESSING", createdAt: "3 days ago" },
];

const STATUS_CONFIG_KB = {
  READY: { label: "Ready", icon: CheckCircle2, color: "text-emerald bg-emerald/10 border-emerald/20" },
  PENDING: { label: "Pending", icon: Clock, color: "text-amber bg-amber/10 border-amber/20" },
  PROCESSING: { label: "Processing", icon: Loader2, color: "text-indigo bg-indigo/10 border-indigo/20" },
  FAILED: { label: "Failed", icon: AlertCircle, color: "text-rose bg-rose/10 border-rose/20" },
};

export default function KnowledgeBasePage() {
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profile, setProfile] = useState(MOCK_PROFILE);

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-6xl mx-auto">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-primary" />
            Knowledge Base
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage your personal brand and knowledge sources
          </p>
        </div>
      </div>

      {/* ─── Brand Profile Card ─── */}
      <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg gradient-primary flex items-center justify-center">
                <span className="text-xs font-bold text-white">A</span>
              </div>
              Brand Profile
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={() => setIsEditingProfile(!isEditingProfile)}
            >
              <Edit className="mr-1.5 h-3 w-3" />
              {isEditingProfile ? "Cancel" : "Edit Profile"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Headline
              </Label>
              {isEditingProfile ? (
                <Input
                  value={profile.headline}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, headline: event.target.value }))
                  }
                />
              ) : (
                <p className="text-sm text-foreground font-medium">
                  {profile.headline}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Target Audience
              </Label>
              {isEditingProfile ? (
                <Input
                  value={profile.audience}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, audience: event.target.value }))
                  }
                />
              ) : (
                <p className="text-sm text-foreground font-medium">
                  {profile.audience}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Content Pillars
            </Label>
            <div className="flex flex-wrap gap-2">
              {profile.pillars.map((pillar) => (
                <Badge
                  key={pillar}
                  className="text-xs font-medium bg-primary/10 text-primary border-primary/20 hover:bg-primary/15"
                >
                  {pillar}
                </Badge>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Voice Rules
              </Label>
              {isEditingProfile ? (
                <Textarea
                  value={profile.voiceRules}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, voiceRules: event.target.value }))
                  }
                />
              ) : (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {profile.voiceRules}
                </p>
              )}
            </div>
            <div className="space-y-1.5">
              <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                Avoid Rules
              </Label>
              {isEditingProfile ? (
                <Textarea
                  value={profile.avoidRules}
                  onChange={(event) =>
                    setProfile((current) => ({ ...current, avoidRules: event.target.value }))
                  }
                />
              ) : (
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {profile.avoidRules}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ─── Knowledge Sources ─── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Knowledge Sources</h2>
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  size="sm"
                  className="h-8 gradient-primary text-white border-0"
                />
              }
            >
                <Plus className="mr-1.5 h-3.5 w-3.5" />
                Add Source
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add Knowledge Source</DialogTitle>
                <DialogDescription>
                  Upload a document or paste text to add to your knowledge base.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Title</Label>
                  <Input placeholder="E.g., My Resume, Company Overview..." />
                </div>
                <div className="space-y-2">
                  <Label>Content</Label>
                  <Textarea
                    placeholder="Paste your text here..."
                    className="min-h-[150px]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Source URL</Label>
                  <Input placeholder="https://example.com/article" type="url" />
                </div>
                <div className="flex items-center justify-center h-24 rounded-lg border-2 border-dashed border-border/40 bg-background/30 cursor-pointer hover:border-primary/30 transition-colors">
                  <div className="text-center">
                    <Upload className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1" />
                    <p className="text-xs text-muted-foreground">
                      Or drag & drop a file
                    </p>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" size="sm">Cancel</Button>
                <Button size="sm" className="gradient-primary text-white border-0">
                  Add Source
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          <Table>
            <TableHeader>
              <TableRow className="border-border/50 hover:bg-transparent">
                <TableHead className="text-[10px] font-semibold uppercase tracking-wider">Name</TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-wider">Type</TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-wider">Status</TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-wider">Added</TableHead>
                <TableHead className="text-[10px] font-semibold uppercase tracking-wider text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_SOURCES.map((source) => {
                const Icon = SOURCE_ICONS[source.type];
                const statusConfig = STATUS_CONFIG_KB[source.status];
                const StatusIcon = statusConfig.icon;
                return (
                  <TableRow key={source.id} className="border-border/30 hover:bg-accent/30">
                    <TableCell className="font-medium text-sm">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        {source.title}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[10px]">
                        {SOURCE_TYPE_LABELS[source.type]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`text-[10px] gap-1 ${statusConfig.color}`}>
                        <StatusIcon className={`h-2.5 w-2.5 ${source.status === "PROCESSING" ? "animate-spin" : ""}`} />
                        {statusConfig.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {source.createdAt}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {source.status === "PENDING" && (
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-primary">
                            Process
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" className="h-7 w-7">
                          <Eye className="h-3.5 w-3.5 text-muted-foreground" />
                        </Button>
                        <Dialog>
                          <DialogTrigger
                            render={
                              <Button variant="ghost" size="icon" className="h-7 w-7" />
                            }
                          >
                              <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-rose" />
                          </DialogTrigger>
                          <DialogContent className="sm:max-w-[380px]">
                            <DialogHeader>
                              <DialogTitle>Delete source?</DialogTitle>
                              <DialogDescription>
                                This removes the source from future AI grounding.
                              </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                              <DialogClose render={<Button variant="outline" size="sm" />}>
                                Cancel
                              </DialogClose>
                              <DialogClose render={<Button variant="destructive" size="sm" />}>
                                Delete
                              </DialogClose>
                            </DialogFooter>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
