"use client";

import { useEffect, useState } from "react";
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
  Save,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SOURCE_TYPE_LABELS } from "@/lib/constants";
import type { KnowledgeSource, KnowledgeSourceType, BrandProfile } from "@/lib/constants";
import { knowledgeApi } from "@/lib/api/knowledge";
import { brandProfileApi } from "@/lib/api/brand-profile";
import { toast } from "sonner";

const SOURCE_ICONS: Record<KnowledgeSourceType, React.ElementType> = {
  RESUME: FileText,
  PORTFOLIO: Briefcase,
  BLOG: Newspaper,
  COMPANY_INFO: Briefcase,
  NOTES: StickyNote,
  ARTICLE: Newspaper,
  DOCUMENT: FileText,
};

const STATUS_CONFIG_KB = {
  READY: { label: "Ready", icon: CheckCircle2, color: "text-emerald bg-emerald/10 border-emerald/20" },
  PENDING: { label: "Pending", icon: Clock, color: "text-amber bg-amber/10 border-amber/20" },
  PROCESSING: { label: "Processing", icon: Loader2, color: "text-indigo bg-indigo/10 border-indigo/20" },
  FAILED: { label: "Failed", icon: AlertCircle, color: "text-rose bg-rose/10 border-rose/20" },
};

function formatRelativeDate(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diffDays = Math.floor((now.getTime() - date.getTime()) / 86400000);
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  if (diffDays < 30) return `${Math.floor(diffDays / 7)} week(s) ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function KnowledgeBasePage() {
  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [profile, setProfile] = useState<BrandProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Add source form state
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<KnowledgeSourceType>("NOTES");
  const [newText, setNewText] = useState("");
  const [isAddingSource, setIsAddingSource] = useState(false);

  // Brand profile edit state
  const [editHeadline, setEditHeadline] = useState("");
  const [editAudience, setEditAudience] = useState("");
  const [editPillars, setEditPillars] = useState("");
  const [editVoiceRules, setEditVoiceRules] = useState("");
  const [editAvoidRules, setEditAvoidRules] = useState("");

  useEffect(() => {
    let isMounted = true;
    async function fetchData() {
      setIsLoading(true);
      try {
        const [sourcesRes, profileRes] = await Promise.allSettled([
          knowledgeApi.list(),
          brandProfileApi.get(),
        ]);
        if (isMounted) {
          if (sourcesRes.status === "fulfilled") setSources(sourcesRes.value.data);
          if (profileRes.status === "fulfilled") {
            const p = profileRes.value.data;
            setProfile(p);
            setEditHeadline(p.headline || "");
            setEditAudience(p.audience || "");
            setEditPillars((p.contentPillars || []).join(", "));
            setEditVoiceRules(p.voiceRules || "");
            setEditAvoidRules(p.avoidRules || "");
          }
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }
    fetchData();
    return () => { isMounted = false; };
  }, []);

  const handleAddSource = async () => {
    if (!newTitle.trim()) return;
    setIsAddingSource(true);
    try {
      const res = await knowledgeApi.create({
        title: newTitle,
        type: newType,
        rawText: newText || undefined,
      });
      setSources((prev) => [res.data, ...prev]);
      setNewTitle("");
      setNewText("");
      toast.success("Knowledge source added");
    } catch {
      toast.error("Failed to add source");
    } finally {
      setIsAddingSource(false);
    }
  };

  const handleProcessSource = async (id: string) => {
    try {
      const res = await knowledgeApi.process(id);
      setSources((prev) => prev.map((s) => (s.id === id ? res.data : s)));
      toast.success("Source processing started");
    } catch {
      toast.error("Failed to process source");
    }
  };

  const handleDeleteSource = async (id: string) => {
    try {
      await knowledgeApi.delete(id);
      setSources((prev) => prev.filter((s) => s.id !== id));
      toast.success("Source deleted");
    } catch {
      toast.error("Failed to delete source");
    }
  };

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const res = await brandProfileApi.update({
        headline: editHeadline,
        audience: editAudience,
        contentPillars: editPillars.split(",").map((s) => s.trim()).filter(Boolean),
        voiceRules: editVoiceRules,
        avoidRules: editAvoidRules,
      });
      setProfile(res.data);
      setIsEditingProfile(false);
      toast.success("Brand profile updated");
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto">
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
              onClick={() => {
                if (isEditingProfile) {
                  setIsEditingProfile(false);
                } else {
                  setIsEditingProfile(true);
                }
              }}
            >
              <Edit className="mr-1.5 h-3 w-3" />
              {isEditingProfile ? "Cancel" : "Edit Profile"}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ) : isEditingProfile ? (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-xs">Headline</Label>
                  <Input value={editHeadline} onChange={(e) => setEditHeadline(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Target Audience</Label>
                  <Input value={editAudience} onChange={(e) => setEditAudience(e.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Content Pillars (comma-separated)</Label>
                <Input value={editPillars} onChange={(e) => setEditPillars(e.target.value)} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-xs">Voice Rules</Label>
                  <Textarea value={editVoiceRules} onChange={(e) => setEditVoiceRules(e.target.value)} className="min-h-[80px]" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs">Avoid Rules</Label>
                  <Textarea value={editAvoidRules} onChange={(e) => setEditAvoidRules(e.target.value)} className="min-h-[80px]" />
                </div>
              </div>
              <Button
                size="sm"
                onClick={handleSaveProfile}
                disabled={isSavingProfile}
                className="gradient-primary text-white border-0"
              >
                {isSavingProfile ? <Loader2 className="mr-1.5 h-3 w-3 animate-spin" /> : <Save className="mr-1.5 h-3 w-3" />}
                {isSavingProfile ? "Saving..." : "Save Profile"}
              </Button>
            </div>
          ) : profile ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Headline</Label>
                  <p className="text-sm text-foreground font-medium">{profile.headline || "—"}</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Target Audience</Label>
                  <p className="text-sm text-foreground font-medium">{profile.audience || "—"}</p>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Content Pillars</Label>
                <div className="flex flex-wrap gap-2">
                  {(profile.contentPillars || []).length > 0 ? (
                    profile.contentPillars.map((pillar) => (
                      <Badge key={pillar} className="text-xs font-medium bg-primary/10 text-primary border-primary/20 hover:bg-primary/15">
                        {pillar}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-xs text-muted-foreground">No pillars set yet</p>
                  )}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Voice Rules</Label>
                  <p className="text-xs text-muted-foreground leading-relaxed">{profile.voiceRules || "—"}</p>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Avoid Rules</Label>
                  <p className="text-xs text-muted-foreground leading-relaxed">{profile.avoidRules || "—"}</p>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">No brand profile found. Click Edit Profile to create one.</p>
          )}
        </CardContent>
      </Card>

      {/* ─── Knowledge Sources ─── */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Knowledge Sources</h2>
          <Dialog>
            <DialogTrigger
              render={
                <Button size="sm" className="h-8 gradient-primary text-white border-0">
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                  Add Source
                </Button>
              }
            />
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
                  <Input
                    placeholder="E.g., My Resume, Company Overview..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={newType} onValueChange={(v) => setNewType(v as KnowledgeSourceType)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.entries(SOURCE_TYPE_LABELS).map(([value, label]) => (
                        <SelectItem key={value} value={value}>{label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Content</Label>
                  <Textarea
                    placeholder="Paste your text here..."
                    className="min-h-[150px]"
                    value={newText}
                    onChange={(e) => setNewText(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <DialogClose
                  render={<Button variant="outline" size="sm" />}
                >
                  Cancel
                </DialogClose>
                <Button
                  size="sm"
                  className="gradient-primary text-white border-0"
                  onClick={handleAddSource}
                  disabled={!newTitle.trim() || isAddingSource}
                >
                  {isAddingSource ? <Loader2 className="mr-1.5 h-3 w-3 animate-spin" /> : <Plus className="mr-1.5 h-3 w-3" />}
                  {isAddingSource ? "Adding..." : "Add Source"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-lg" />)}
            </div>
          ) : sources.length === 0 ? (
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <BookOpen className="h-10 w-10 text-muted-foreground/40 mb-3" />
              <h3 className="text-sm font-semibold text-foreground mb-1">No sources yet</h3>
              <p className="text-xs text-muted-foreground max-w-xs">
                Add your resume, notes, or articles to help AI generate personalized content
              </p>
            </CardContent>
          ) : (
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
                {sources.map((source) => {
                  const Icon = SOURCE_ICONS[source.type] || FileText;
                  const statusConfig = STATUS_CONFIG_KB[source.status] || STATUS_CONFIG_KB.PENDING;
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
                        {formatRelativeDate(source.createdAt)}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {source.status === "PENDING" && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 text-xs text-primary"
                              onClick={() => handleProcessSource(source.id)}
                            >
                              Process
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7"
                            onClick={() => handleDeleteSource(source.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-rose" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </Card>
      </div>
    </div>
  );
}
