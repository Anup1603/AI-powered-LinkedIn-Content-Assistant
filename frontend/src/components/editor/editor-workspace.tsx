"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { toast } from "sonner";
import {
  PenLine,
  Bold,
  Italic,
  List,
  Sparkles,
  ArrowDownToLine,
  ArrowUpToLine,
  Wand2,
  RefreshCw,
  Languages,
  Copy,
  CalendarPlus,
  Save,
  BookOpen,
  History,
  Lightbulb,
  Image as ImageIcon,
  Check,
  Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  FORMAT_LABELS,
  TONE_LABELS,
  SOURCE_TYPE_LABELS,
  STATUS_CONFIG,
} from "@/lib/constants";
import type {
  PostFormat,
  Tone,
  PostStatus,
  KnowledgeSource,
} from "@/lib/constants";
import { postsApi } from "@/lib/api/posts";
import { aiApi, type RewriteRequest } from "@/lib/api/ai";
import { knowledgeApi } from "@/lib/api/knowledge";
import { PostStatusControl } from "@/components/posts/post-status-control";
import { PostAttachments } from "@/components/editor/post-attachments";

const maxChars = 3000;

interface PostVersion {
  id: string;
  reason: string | null;
  createdAt: string;
  content: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function textToEditorHtml(value: string) {
  if (!value) return "<p></p>";
  return value
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function EditorWorkspace({ postId }: { postId?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [editingId, setEditingId] = useState<string | undefined>(postId);
  const [isLoading, setIsLoading] = useState(Boolean(postId));
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [format, setFormat] = useState<PostFormat>("THOUGHT_LEADERSHIP");
  const [tone, setTone] = useState<Tone>("FOUNDER");
  const [status, setStatus] = useState<PostStatus>("DRAFT");
  const [postScheduledFor, setPostScheduledFor] = useState<string | null>(null);
  const [versions, setVersions] = useState<PostVersion[]>([]);

  const [isCopied, setIsCopied] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isScheduling, setIsScheduling] = useState(false);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [scheduledFor, setScheduledFor] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  const [sources, setSources] = useState<KnowledgeSource[]>([]);

  const editor = useEditor({
    extensions: [StarterKit],
    content: "<p></p>",
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-105 rounded-xl bg-card/60 px-5 py-4 text-sm leading-relaxed outline-none",
      },
    },
    onUpdate: ({ editor: activeEditor }) => {
      setContent(activeEditor.getText({ blockSeparator: "\n\n" }));
    },
  });

  // Track whether the editor has been seeded so we don't clobber user edits.
  const seededRef = useRef(false);

  // ─── Load existing post, or seed from query params (new draft) ───
  useEffect(() => {
    let active = true;

    async function load() {
      if (postId) {
        setIsLoading(true);
        try {
          const { data } = await postsApi.get(postId);
          if (!active) return;
          setEditingId(data.id);
          setTitle(data.title ?? "");
          setContent(data.content ?? "");
          setFormat(data.format);
          setTone(data.tone);
          setStatus(data.status);
          setPostScheduledFor(data.scheduledFor ?? null);
          setVersions(
            ((data as unknown as { versions?: PostVersion[] }).versions ?? []).map(
              (v) => ({
                id: v.id,
                reason: v.reason,
                createdAt: v.createdAt,
                content: v.content,
              })
            )
          );
          setLoadError(null);
        } catch {
          if (active)
            setLoadError(
              "Could not load this post. Make sure the backend is running."
            );
        } finally {
          if (active) setIsLoading(false);
        }
      } else {
        // New draft — optionally prefilled from the Generate page.
        const qContent = searchParams.get("content");
        const qTitle = searchParams.get("title");
        const qFormat = searchParams.get("format") as PostFormat | null;
        const qTone = searchParams.get("tone") as Tone | null;
        if (qContent) setContent(qContent);
        if (qTitle) setTitle(qTitle);
        if (qFormat && FORMAT_LABELS[qFormat]) setFormat(qFormat);
        if (qTone && TONE_LABELS[qTone]) setTone(qTone);
        setIsLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId]);

  // ─── Seed the TipTap editor once content + editor are both ready ───
  useEffect(() => {
    if (editor && !isLoading && !seededRef.current) {
      editor.commands.setContent(textToEditorHtml(content));
      seededRef.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editor, isLoading]);

  // ─── Load knowledge sources for the context panel ───
  useEffect(() => {
    let active = true;
    knowledgeApi
      .list()
      .then(({ data }) => active && setSources(data))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const charCount = content.length;
  const wordCount = content.split(/\s+/).filter(Boolean).length;

  // ─── Persist draft (create or update) ───
  async function persist(opts?: { silent?: boolean }): Promise<string | null> {
    const text = content.trim();
    if (!text) {
      if (!opts?.silent) toast.error("Write some content before saving.");
      return null;
    }
    setIsSaving(true);
    try {
      if (editingId) {
        const { data } = await postsApi.update(editingId, {
          title: title || undefined,
          format,
          tone,
          content: text,
        });
        setVersions(
          (data as unknown as { versions?: PostVersion[] }).versions ?? versions
        );
        setStatus(data.status);
        if (!opts?.silent) toast.success("Draft saved.");
        setLastSavedAt(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
        return editingId;
      }
      const { data } = await postsApi.create({
        title: title || undefined,
        format,
        tone,
        content: text,
      });
      setEditingId(data.id);
      setStatus(data.status);
      setVersions((data as unknown as { versions?: PostVersion[] }).versions ?? []);
      if (!opts?.silent) toast.success("Draft created.");
      setLastSavedAt(new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
      // Reflect the new id in the URL without a full navigation.
      router.replace(`/editor/${data.id}`);
      return data.id;
    } catch {
      if (!opts?.silent) toast.error("Failed to save. Is the backend running?");
      return null;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSchedule() {
    if (!scheduledFor) {
      toast.error("Pick a date and time first.");
      return;
    }
    setIsScheduling(true);
    try {
      const id = editingId ?? (await persist({ silent: true }));
      if (!id) {
        toast.error("Save the draft before scheduling.");
        return;
      }
      const iso = new Date(scheduledFor).toISOString();
      const { data } = await postsApi.schedule(id, iso);
      setStatus(data.status);
      setPostScheduledFor(data.scheduledFor ?? null);
      toast.success("Post scheduled. Publishing still needs your confirmation.");
    } catch {
      toast.error("Failed to schedule the post.");
    } finally {
      setIsScheduling(false);
    }
  }

  function handleCopy() {
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    toast.success("Copied to clipboard.");
    setTimeout(() => setIsCopied(false), 2000);
  }

  async function applyAiAction(action: RewriteRequest["action"]) {
    if (!editor) return;
    const text = editor.getText({ blockSeparator: "\n\n" }).trim();
    if (!text) {
      toast.error("Write something for the AI to work on.");
      return;
    }
    setBusyAction(action);
    try {
      const { data } = await aiApi.rewrite({
        text,
        action,
        tone: action === "CHANGE_TONE" ? tone : undefined,
      });
      const next = data.rewrittenText?.trim();
      if (!next) {
        toast.error("The AI returned an empty result.");
        return;
      }
      editor.commands.setContent(textToEditorHtml(next));
      setContent(next);
      toast.success(`Applied: ${action.toLowerCase().replace("_", " ")}`);
    } catch {
      toast.error("AI request failed. Check the backend / API key.");
    } finally {
      setBusyAction(null);
    }
  }

  const aiActions = [
    { label: "Rewrite", icon: RefreshCw, action: "REWRITE" as const },
    { label: "Shorten", icon: ArrowDownToLine, action: "SHORTEN" as const },
    { label: "Expand", icon: ArrowUpToLine, action: "EXPAND" as const },
    { label: "Improve", icon: Wand2, action: "IMPROVE" as const },
    { label: "Tone", icon: Languages, action: "CHANGE_TONE" as const },
  ];

  const statusConfig = STATUS_CONFIG[status];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 border-b border-border/50 bg-background/95 px-6 py-4 backdrop-blur lg:px-8">
      {/* ─── Header ─── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <PenLine className="h-6 w-6 text-primary" />
            Post Editor
            {editingId ? (
              <PostStatusControl
                postId={editingId}
                status={status}
                scheduledFor={postScheduledFor}
                align="start"
                onChanged={(post) => {
                  setStatus(post.status);
                  setPostScheduledFor(post.scheduledFor ?? null);
                }}
              />
            ) : (
              <Badge
                variant="outline"
                className={`ml-1 text-[10px] border-0 ${statusConfig.color}`}
              >
                {statusConfig.label}
              </Badge>
            )}
          </h1>
          <p className="text-sm text-muted-foreground">
            {editingId
              ? "Editing a saved draft — changes are stored as versions"
              : "New draft — save it to keep your work"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={() => persist()}
            disabled={isSaving}
          >
            {isSaving ? (
              <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
            ) : (
              <Save className="mr-1.5 h-3 w-3" />
            )}
            {isSaving ? "Saving..." : "Save Draft"}
          </Button>
          <Dialog>
            <DialogTrigger
              render={
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs text-teal border-teal/30 hover:bg-teal/10"
                />
              }
            >
              <CalendarPlus className="mr-1.5 h-3 w-3" />
              Schedule
            </DialogTrigger>
            <DialogContent className="sm:max-w-105">
              <DialogHeader>
                <DialogTitle>Schedule post</DialogTitle>
                <DialogDescription>
                  Choose a date and time. Publishing still requires your
                  confirmation — the app never posts to LinkedIn on its own.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-2 py-2">
                <Label htmlFor="scheduled-for">Date and time</Label>
                <Input
                  id="scheduled-for"
                  type="datetime-local"
                  value={scheduledFor}
                  onChange={(event) => setScheduledFor(event.target.value)}
                />
              </div>
              <DialogFooter>
                <DialogClose
                  render={
                    <Button variant="outline" size="sm">
                      Cancel
                    </Button>
                  }
                />
                <Button
                  size="sm"
                  className="gradient-primary border-0 text-white"
                  onClick={handleSchedule}
                  disabled={isScheduling}
                >
                  {isScheduling && (
                    <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                  )}
                  Save Schedule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button size="sm" className="h-8 text-xs" onClick={handleCopy}>
            {isCopied ? (
              <Check className="mr-1.5 h-3 w-3" />
            ) : (
              <Copy className="mr-1.5 h-3 w-3" />
            )}
            {isCopied ? "Copied!" : "Copy"}
          </Button>
        </div>
      </div>
      </div>

      {/* Scrollable content */}
      <div className="px-6 py-6 lg:px-8">
      {loadError && (
        <Card className="mb-4 border-rose/30 bg-rose/5">
          <CardContent className="p-4 text-sm text-rose">{loadError}</CardContent>
        </Card>
      )}

      {/* ─── Editor Layout ─── */}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left: Editor Panel */}
        <div className="space-y-4">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-semibold bg-transparent border-0 border-b border-border/50 rounded-none px-0 h-auto py-2 focus-visible:ring-0 focus-visible:border-primary/50"
            placeholder="Post title (optional)..."
          />

          <div className="flex items-center gap-2 flex-wrap">
            <Select value={format} onValueChange={(v) => setFormat(v as PostFormat)}>
              <SelectTrigger className="h-7 w-auto text-xs border-0 bg-primary/10 text-primary font-medium gap-1.5 pl-2.5 pr-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FORMAT_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="text-xs">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={tone} onValueChange={(v) => setTone(v as Tone)}>
              <SelectTrigger className="h-7 w-auto text-xs border-0 bg-teal/10 text-teal font-medium gap-1.5 pl-2.5 pr-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TONE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="text-xs">
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Toolbar */}
          <Card className="border-border/50 bg-card/80">
            <CardContent className="p-2">
              <div className="flex items-center gap-1 flex-wrap">
                <Toggle
                  size="sm"
                  className="h-8 w-8 p-0"
                  pressed={editor?.isActive("bold") ?? false}
                  onPressedChange={() => editor?.chain().focus().toggleBold().run()}
                  aria-label="Bold"
                >
                  <Bold className="h-4 w-4" />
                </Toggle>
                <Toggle
                  size="sm"
                  className="h-8 w-8 p-0"
                  pressed={editor?.isActive("italic") ?? false}
                  onPressedChange={() => editor?.chain().focus().toggleItalic().run()}
                  aria-label="Italic"
                >
                  <Italic className="h-4 w-4" />
                </Toggle>
                <Toggle
                  size="sm"
                  className="h-8 w-8 p-0"
                  pressed={editor?.isActive("bulletList") ?? false}
                  onPressedChange={() =>
                    editor?.chain().focus().toggleBulletList().run()
                  }
                  aria-label="Bulleted list"
                >
                  <List className="h-4 w-4" />
                </Toggle>

                <Separator orientation="vertical" className="h-6 mx-1" />

                {aiActions.map((action) => (
                  <Button
                    key={action.action}
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10"
                    onClick={() => applyAiAction(action.action)}
                    disabled={busyAction !== null}
                  >
                    {busyAction === action.action ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <action.icon className="h-3.5 w-3.5" />
                    )}
                    {action.label}
                  </Button>
                ))}

                <Separator orientation="vertical" className="h-6 mx-1" />

                <Badge
                  variant="outline"
                  className="text-[10px] ml-auto text-muted-foreground border-0 bg-transparent"
                >
                  <Sparkles className="mr-1 h-2.5 w-2.5 text-primary" />
                  AI-Powered
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Rich Text Editor */}
          <div className="rounded-xl border border-border/50 bg-card/60 focus-within:border-primary/30">
            {isLoading ? (
              <div className="min-h-105 space-y-3 p-5">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ) : editor ? (
              <EditorContent editor={editor} />
            ) : (
              <div className="min-h-105 p-5 text-sm text-muted-foreground">
                Loading editor...
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-4">
              <span className={charCount > maxChars ? "text-rose" : ""}>
                {charCount.toLocaleString()} / {maxChars.toLocaleString()} characters
              </span>
              <span>{wordCount} words</span>
            </div>
            {lastSavedAt && <span className="text-[10px]">Saved at {lastSavedAt}</span>}
          </div>

          <PostAttachments
            postId={editingId}
            onRequirePost={() => persist({ silent: true })}
            pendingAssetId={searchParams.get("assetId") ?? undefined}
          />
        </div>

        {/* Right: Context Panel */}
        <div className="space-y-4">
          <Tabs defaultValue="knowledge" className="w-full">
            <TabsList className="w-full h-9 bg-card border border-border/50">
              <TabsTrigger value="knowledge" className="text-xs flex-1 gap-1">
                <BookOpen className="h-3 w-3" />
                Knowledge
              </TabsTrigger>
              <TabsTrigger value="history" className="text-xs flex-1 gap-1">
                <History className="h-3 w-3" />
                History
              </TabsTrigger>
              <TabsTrigger value="suggestions" className="text-xs flex-1 gap-1">
                <Lightbulb className="h-3 w-3" />
                AI Tips
              </TabsTrigger>
            </TabsList>

            {/* Knowledge Tab — real sources */}
            <TabsContent value="knowledge" className="mt-3 space-y-3">
              <Card className="border-border/50 bg-card/80">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Knowledge Sources
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2">
                  {sources.length === 0 ? (
                    <p className="text-xs text-muted-foreground">
                      No sources yet.{" "}
                      <Link
                        href="/knowledge-base"
                        className="text-primary hover:underline"
                      >
                        Add knowledge
                      </Link>{" "}
                      to ground your posts.
                    </p>
                  ) : (
                    sources.slice(0, 6).map((source) => (
                      <div
                        key={source.id}
                        className="flex items-center justify-between p-2.5 rounded-lg bg-background/50 border border-border/30"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                          <div className="min-w-0">
                            <p className="text-xs font-medium truncate">
                              {source.title}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {SOURCE_TYPE_LABELS[source.type]}
                            </p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className="text-[9px] border-emerald/30 text-emerald shrink-0"
                        >
                          {source.status}
                        </Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab — real versions */}
            <TabsContent value="history" className="mt-3 space-y-3">
              <Card className="border-border/50 bg-card/80">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Version History
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <ScrollArea className="h-70">
                    <div className="space-y-2">
                      {versions.length === 0 ? (
                        <p className="text-xs text-muted-foreground">
                          Versions appear here each time you save.
                        </p>
                      ) : (
                        versions.map((version, index) => (
                          <button
                            key={version.id}
                            onClick={() => {
                              editor?.commands.setContent(
                                textToEditorHtml(version.content)
                              );
                              setContent(version.content);
                              toast.success("Loaded version into the editor.");
                            }}
                            className="w-full text-left p-2.5 rounded-lg bg-background/50 border border-border/30 hover:border-primary/30 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-foreground">
                                {version.reason ?? "Update"}
                              </span>
                              <span className="text-[10px] text-muted-foreground">
                                {relativeTime(version.createdAt)}
                              </span>
                            </div>
                            <p className="text-[11px] text-muted-foreground line-clamp-1">
                              {version.content.slice(0, 80)}
                            </p>
                            {index === 0 && (
                              <Badge
                                variant="outline"
                                className="text-[9px] mt-1 border-primary/30 text-primary"
                              >
                                Latest
                              </Badge>
                            )}
                          </button>
                        ))
                      )}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Suggestions Tab */}
            <TabsContent value="suggestions" className="mt-3 space-y-3">
              <Card className="border-border/50 bg-card/80">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    AI Editing
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2">
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Use the toolbar actions — Rewrite, Shorten, Expand, Improve,
                    and Tone — to transform your draft with AI. Each action sends
                    the current text to the model and replaces it with the result.
                  </p>
                  <div className="flex gap-2.5 p-2.5 rounded-lg bg-primary/5 border border-primary/10">
                    <Lightbulb className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                    <p className="text-xs text-foreground/80 leading-relaxed">
                      Tip: add documents in the Knowledge Base so generated and
                      rewritten content reflects your real experience.
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Visual Asset */}
              <Card className="border-border/50 bg-card/80">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Visual Asset
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="flex items-center justify-center h-24 rounded-lg border-2 border-dashed border-border/40 bg-background/30">
                    <div className="text-center">
                      <ImageIcon className="h-6 w-6 text-muted-foreground/50 mx-auto mb-1" />
                      <p className="text-[10px] text-muted-foreground">
                        <Link
                          href="/visual-studio"
                          className="text-primary hover:underline"
                        >
                          Create visual
                        </Link>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
      </div>
    </div>
  );
}
