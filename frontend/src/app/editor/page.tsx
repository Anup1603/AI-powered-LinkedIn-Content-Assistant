"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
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
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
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
import { FORMAT_LABELS, TONE_LABELS } from "@/lib/constants";
import type { PostFormat, Tone } from "@/lib/constants";

const MOCK_CONTENT = `🚀 Stop waiting for the perfect moment to build.

I started building LinkedIn AI Studio with zero users, zero funding, and zero certainty it would work.

Here's what I learned after 6 months:

→ Perfection is the enemy of progress
→ Your first version will embarrass you (and that's fine)
→ Real feedback beats imagined scenarios
→ Ship weekly, not yearly

The market doesn't reward perfection. It rewards action.

Every successful founder I know started with something embarrassingly simple. Not a polished product, but a working prototype that solved ONE problem.

That's exactly what I did. And here we are.

What are you building right now? 👇

#BuildInPublic #Startup #AI #ContentCreation`;

const MOCK_VERSIONS = [
  { id: "v1", reason: "AI rewrite", createdAt: "2 min ago", preview: "🚀 Stop waiting for the perfect..." },
  { id: "v2", reason: "Manual edit", createdAt: "15 min ago", preview: "Building in public: Why I chose..." },
  { id: "v3", reason: "Original draft", createdAt: "1 hour ago", preview: "I want to share my journey of..." },
];

const MOCK_SUGGESTIONS = [
  "Add a specific metric or result to strengthen credibility",
  "Consider adding a CTA that asks readers to share their projects",
];

const MOCK_SOURCES = [
  { title: "Resume 2026", type: "Resume", relevance: "High" },
  { title: "Portfolio Notes", type: "Notes", relevance: "Medium" },
];

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function textToEditorHtml(value: string) {
  return value
    .split(/\n{2,}/)
    .map((block) => `<p>${escapeHtml(block).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export default function EditorPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 lg:p-8 text-sm text-muted-foreground">
          Loading editor...
        </div>
      }
    >
      <EditorWorkspace />
    </Suspense>
  );
}

function EditorWorkspace() {
  const searchParams = useSearchParams();
  const incomingContent = searchParams.get("content");
  const [title, setTitle] = useState("Why I stopped chasing perfection and started shipping");
  const [content, setContent] = useState(incomingContent || MOCK_CONTENT);
  const [format, setFormat] = useState<PostFormat>("THOUGHT_LEADERSHIP");
  const [tone, setTone] = useState<Tone>("FOUNDER");
  const [isCopied, setIsCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [scheduledFor, setScheduledFor] = useState("");
  const [lastSavedAt, setLastSavedAt] = useState("Just now");
  const editor = useEditor({
    extensions: [StarterKit],
    content: textToEditorHtml(incomingContent || MOCK_CONTENT),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[420px] rounded-xl bg-card/60 px-5 py-4 text-sm leading-relaxed outline-none",
      },
    },
    onUpdate: ({ editor: activeEditor }) => {
      setContent(activeEditor.getText({ blockSeparator: "\n\n" }));
    },
  });

  const charCount = content.length;
  const wordCount = content.split(/\s+/).filter(Boolean).length;
  const maxChars = 3000;

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setLastSavedAt(
        new Date().toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
        })
      );
    }, 900);

    return () => window.clearTimeout(timeoutId);
  }, [content, format, title, tone]);

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleSave = () => {
    setIsSaved(true);
    setLastSavedAt(
      new Date().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    );
    setTimeout(() => setIsSaved(false), 2000);
  };

  const applyAiAction = (action: string) => {
    if (!editor) return;

    const text = editor.getText({ blockSeparator: "\n\n" }).trim();
    if (!text) return;

    const nextText =
      action === "SHORTEN"
        ? text.split(/\n{2,}/).slice(0, 6).join("\n\n")
        : action === "EXPAND"
          ? `${text}\n\nOne practical takeaway: start with a narrow problem, share the work, and let real feedback shape the next version.`
          : action === "CHANGE_TONE"
            ? text.replace("Stop waiting", "Here is the practical truth: stop waiting")
            : action === "IMPROVE"
              ? `${text}\n\nClear lesson: momentum compounds faster than polish.`
              : text.replace("What are you building right now?", "What is one thing you are shipping this week?");

    editor.commands.setContent(textToEditorHtml(nextText));
    setContent(nextText);
  };

  const aiActions = [
    { label: "Rewrite", icon: RefreshCw, action: "REWRITE" },
    { label: "Shorten", icon: ArrowDownToLine, action: "SHORTEN" },
    { label: "Expand", icon: ArrowUpToLine, action: "EXPAND" },
    { label: "Improve", icon: Wand2, action: "IMPROVE" },
    { label: "Tone", icon: Languages, action: "CHANGE_TONE" },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between mb-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <PenLine className="h-6 w-6 text-primary" />
            Post Editor
          </h1>
          <p className="text-sm text-muted-foreground">
            Refine your content with AI-powered editing tools
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 text-xs" onClick={handleSave}>
            {isSaved ? <Check className="mr-1.5 h-3 w-3 text-emerald" /> : <Save className="mr-1.5 h-3 w-3" />}
            {isSaved ? "Saved!" : "Save Draft"}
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
            <DialogContent className="sm:max-w-[420px]">
              <DialogHeader>
                <DialogTitle>Schedule post</DialogTitle>
                <DialogDescription>
                  Choose a date and time. Publishing still requires user confirmation.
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
                <Button variant="outline" size="sm">
                  Cancel
                </Button>
                <Button size="sm" className="gradient-primary border-0 text-white">
                  Save Schedule
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button size="sm" className="h-8 text-xs" onClick={handleCopy}>
            {isCopied ? <Check className="mr-1.5 h-3 w-3" /> : <Copy className="mr-1.5 h-3 w-3" />}
            {isCopied ? "Copied!" : "Copy"}
          </Button>
        </div>
      </div>

      {/* ─── Editor Layout ─── */}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Left: Editor Panel */}
        <div className="space-y-4">
          {/* Title */}
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="text-lg font-semibold bg-transparent border-0 border-b border-border/50 rounded-none px-0 h-auto py-2 focus-visible:ring-0 focus-visible:border-primary/50"
            placeholder="Post title (optional)..."
          />

          {/* Format & Tone Badges */}
          <div className="flex items-center gap-2 flex-wrap">
            <Select value={format} onValueChange={(v) => setFormat(v as PostFormat)}>
              <SelectTrigger className="h-7 w-auto text-xs border-0 bg-primary/10 text-primary font-medium gap-1.5 pl-2.5 pr-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(FORMAT_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="text-xs">{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={tone} onValueChange={(v) => setTone(v as Tone)}>
              <SelectTrigger className="h-7 w-auto text-xs border-0 bg-teal/10 text-teal font-medium gap-1.5 pl-2.5 pr-1.5">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(TONE_LABELS).map(([value, label]) => (
                  <SelectItem key={value} value={value} className="text-xs">{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Toolbar */}
          <Card className="border-border/50 bg-card/80">
            <CardContent className="p-2">
              <div className="flex items-center gap-1 flex-wrap">
                {/* Text formatting */}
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
                  onPressedChange={() => editor?.chain().focus().toggleBulletList().run()}
                  aria-label="Bulleted list"
                >
                  <List className="h-4 w-4" />
                </Toggle>

                <Separator orientation="vertical" className="h-6 mx-1" />

                {/* AI Actions */}
                {aiActions.map((action) => (
                  <Button
                    key={action.action}
                    variant="ghost"
                    size="sm"
                    className="h-8 text-xs gap-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10"
                    onClick={() => applyAiAction(action.action)}
                  >
                    <action.icon className="h-3.5 w-3.5" />
                    {action.label}
                  </Button>
                ))}

                <Separator orientation="vertical" className="h-6 mx-1" />

                <Badge variant="outline" className="text-[10px] ml-auto text-muted-foreground border-0 bg-transparent">
                  <Sparkles className="mr-1 h-2.5 w-2.5 text-primary" />
                  AI-Powered
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Rich Text Editor */}
          <div className="rounded-xl border border-border/50 bg-card/60 focus-within:border-primary/30">
            {editor ? (
              <EditorContent editor={editor} />
            ) : (
              <div className="min-h-[420px] p-5 text-sm text-muted-foreground">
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
            <span className="text-[10px]">Auto-saved at {lastSavedAt}</span>
          </div>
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

            {/* Knowledge Tab */}
            <TabsContent value="knowledge" className="mt-3 space-y-3">
              <Card className="border-border/50 bg-card/80">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Sources Used
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2">
                  {MOCK_SOURCES.map((source) => (
                    <div
                      key={source.title}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-background/50 border border-border/30"
                    >
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-3.5 w-3.5 text-primary shrink-0" />
                        <div>
                          <p className="text-xs font-medium">{source.title}</p>
                          <p className="text-[10px] text-muted-foreground">{source.type}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[9px] border-emerald/30 text-emerald">
                        {source.relevance}
                      </Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            {/* History Tab */}
            <TabsContent value="history" className="mt-3 space-y-3">
              <Card className="border-border/50 bg-card/80">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Version History
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <ScrollArea className="h-[280px]">
                    <div className="space-y-2">
                      {MOCK_VERSIONS.map((version, index) => (
                        <button
                          key={version.id}
                          className="w-full text-left p-2.5 rounded-lg bg-background/50 border border-border/30 hover:border-primary/30 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-foreground">
                              {version.reason}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {version.createdAt}
                            </span>
                          </div>
                          <p className="text-[11px] text-muted-foreground line-clamp-1">
                            {version.preview}
                          </p>
                          {index === 0 && (
                            <Badge variant="outline" className="text-[9px] mt-1 border-primary/30 text-primary">
                              Current
                            </Badge>
                          )}
                        </button>
                      ))}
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
                    AI Suggestions
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2">
                  {MOCK_SUGGESTIONS.map((suggestion, index) => (
                    <div
                      key={index}
                      className="flex gap-2.5 p-2.5 rounded-lg bg-primary/5 border border-primary/10"
                    >
                      <Lightbulb className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                      <p className="text-xs text-foreground/80 leading-relaxed">{suggestion}</p>
                    </div>
                  ))}
                  <Button variant="ghost" size="sm" className="w-full text-xs text-primary mt-2 h-8">
                    <Sparkles className="mr-1.5 h-3 w-3" />
                    Get More Suggestions
                  </Button>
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
                        <Link href="/visual-studio" className="text-primary hover:underline">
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
  );
}
