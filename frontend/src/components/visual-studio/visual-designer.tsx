"use client";

import { createElement, useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toPng } from "html-to-image";
import {
  Download,
  FileImage,
  FileText,
  Presentation,
  Loader2,
  Sparkles,
  Plus,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Library,
  Send,
  ImageOff,
  Save,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { aiApi } from "@/lib/api/ai";
import {
  assetApi,
  dataUrlToBlob,
  type Asset,
  type AssetKind,
} from "@/lib/api/assets";
import { cn } from "@/lib/utils";
import {
  Artboard,
  TEMPLATES,
  FONT_STACKS,
  FONT_OPTIONS,
  isWide,
  targetWidth,
  refWidth,
  type Template,
  type Slide,
  type RenderItem,
  type DesignConfig,
} from "./artboard";

type ExportFmt = "png" | "pdf" | "pptx";

interface VisualDesignerProps {
  /** Hydrate the designer from an existing saved asset (edit-by-id / drawer). */
  initialAsset?: Asset;
  /** Compact layout for the editor drawer (no max-width centering). */
  embedded?: boolean;
  /** Post body to seed AI generation when no explicit topic is typed. */
  seedContent?: string;
  /** Attach-to-post handler (editor drawer). Falls back to navigation. */
  onAttach?: (asset: Asset) => void;
  /** Called after any successful save (e.g. to refresh a library list). */
  onSaved?: (asset: Asset) => void;
}

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function shortDate() {
  const d = new Date();
  return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/**
 * Deterministic JSON with recursively sorted object keys. Asset.config is
 * stored as Postgres jsonb, which does NOT preserve key order — so a plain
 * JSON.stringify comparison would always differ. Sorting keys makes the
 * dirty-check reliable (Save stays disabled until a real change).
 */
function stableStringify(value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(stableStringify).join(",")}]`;
  }
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort();
    return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "null";
}

function snippet(text: string, words = 4) {
  const parts = text.trim().split(/\s+/).filter(Boolean).slice(0, words);
  const s = parts.join(" ");
  return s.length > 28 ? `${s.slice(0, 28)}…` : s;
}

export function VisualDesigner({
  initialAsset,
  embedded = false,
  seedContent,
  onAttach,
  onSaved,
}: VisualDesignerProps) {
  const router = useRouter();

  const init = (initialAsset?.config ?? null) as Partial<DesignConfig> | null;

  const [template, setTemplate] = useState<Template>(init?.template ?? "quote");
  const [brandColor, setBrandColor] = useState(init?.brandColor ?? "#6366f1");
  const [fontScale, setFontScale] = useState(init?.fontScale ?? 1);
  const [fontFamily, setFontFamily] = useState(init?.fontFamily ?? "sans");

  // content — labeled starter text the user overwrites (dummy design data only).
  const [quote, setQuote] = useState(
    init?.quote ?? "The best time to build is when no one is watching.",
  );
  const [author, setAuthor] = useState(init?.author ?? "Anup Shaw.");
  const [bannerTitle, setBannerTitle] = useState(
    init?.bannerTitle ?? "We're hiring a founding engineer",
  );
  const [bannerSubtitle, setBannerSubtitle] = useState(
    init?.bannerSubtitle ?? "Join the team",
  );
  const [annHeadline, setAnnHeadline] = useState(
    init?.annHeadline ?? "We raised our seed round",
  );
  const [annBody, setAnnBody] = useState(
    init?.annBody ?? "Grateful for the partners betting on us early.",
  );
  const [annCta, setAnnCta] = useState(init?.annCta ?? "Announcement");
  const [slides, setSlides] = useState<Slide[]>(
    init?.slides && init.slides.length
      ? init.slides
      : [
          { heading: "Lesson 1", body: "Ship in small slices, not big bangs." },
          { heading: "Lesson 2", body: "Your tests are the migration plan." },
          { heading: "Lesson 3", body: "Momentum beats perfection." },
        ],
  );
  const [caption, setCaption] = useState(init?.caption ?? "");
  const [current, setCurrent] = useState(0);

  const [isWriting, setIsWriting] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [exporting, setExporting] = useState<ExportFmt | "save" | "apply" | null>(
    null,
  );

  // Identity of the asset being edited (enables Replace vs Save-as-new).
  const [editingAssetId, setEditingAssetId] = useState<string | undefined>(
    initialAsset?.id,
  );
  const exportRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Save dialog state.
  const [saveOpen, setSaveOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");

  const buildConfig = useCallback(
    (): DesignConfig => ({
      template,
      brandColor,
      fontScale,
      fontFamily,
      quote,
      author,
      bannerTitle,
      bannerSubtitle,
      annHeadline,
      annBody,
      annCta,
      slides,
      caption,
    }),
    [template, brandColor, fontScale, fontFamily, quote, author, bannerTitle, bannerSubtitle, annHeadline, annBody, annCta, slides, caption],
  );

  // Baseline config to detect "are there changes?" while editing an asset.
  // Kept in state so the dirty check can be read during render.
  const [baseline, setBaseline] = useState<string>(
    initialAsset?.config ? stableStringify(initialAsset.config) : "",
  );
  const isDirty =
    !editingAssetId || stableStringify(buildConfig()) !== baseline;

  // ─── Build the render items (pages) for the current template ───
  const buildItems = useCallback((): RenderItem[] => {
    switch (template) {
      case "quote":
        return [{ template, quote, author }];
      case "banner":
        return [{ template, title: bannerTitle, subtitle: bannerSubtitle }];
      case "announcement":
        return [{ template, headline: annHeadline, body: annBody, cta: annCta }];
      case "carousel":
        return slides.map((s, i) => ({
          template,
          heading: s.heading,
          body: s.body,
          index: i,
          total: slides.length,
        }));
    }
  }, [template, quote, author, bannerTitle, bannerSubtitle, annHeadline, annBody, annCta, slides]);

  const items = buildItems();

  // ─── Rasterize every page at native size ───
  async function renderPngs(): Promise<string[]> {
    if (document.fonts?.ready) await document.fonts.ready;
    const w = targetWidth(template);
    const urls: string[] = [];
    for (const node of exportRefs.current) {
      if (!node) continue;
      const ratio = node.offsetWidth ? w / node.offsetWidth : 2;
      urls.push(
        await toPng(node, { cacheBust: true, pixelRatio: ratio, backgroundColor: "#ffffff" }),
      );
    }
    return urls;
  }

  function download(href: string, name: string) {
    const a = document.createElement("a");
    a.href = href;
    a.download = name;
    a.click();
  }

  async function exportAs(fmt: ExportFmt) {
    setExporting(fmt);
    try {
      const urls = await renderPngs();
      if (urls.length === 0) return;
      const wide = isWide(template);
      const W = targetWidth(template);
      const H = wide ? 627 : 1080;

      if (fmt === "png") {
        urls.forEach((u, i) =>
          download(u, urls.length > 1 ? `visual-${i + 1}.png` : "visual.png"),
        );
      } else if (fmt === "pdf") {
        const { pdf, Document, Page, Image } = await import("@react-pdf/renderer");
        const doc = createElement(
          Document,
          null,
          ...urls.map((u, i) =>
            createElement(
              Page,
              { key: i, size: [W, H] as [number, number], style: { padding: 0 } },
              createElement(Image, { src: u, style: { width: "100%", height: "100%" } }),
            ),
          ),
        );
        const blob = await pdf(doc).toBlob();
        const url = URL.createObjectURL(blob);
        download(url, "visual.pdf");
        URL.revokeObjectURL(url);
      } else {
        const PptxGen = (await import("pptxgenjs")).default;
        const pptx = new PptxGen();
        const slideW = 10;
        const slideH = 5.63;
        urls.forEach((u) => {
          const s = pptx.addSlide();
          const h = wide ? (slideW * H) / W : 5;
          const w = wide ? slideW : 5;
          s.addImage({ data: u, x: (slideW - w) / 2, y: (slideH - h) / 2, w, h });
        });
        await pptx.writeFile({ fileName: "visual.pptx" });
      }
    } catch {
      toast.error("Export failed.");
    } finally {
      setExporting(null);
    }
  }

  /** Build the rendered file (PNG card or multi-page PDF for carousels). */
  async function renderFile(): Promise<
    { file: Blob; filename: string; kind: AssetKind; pageCount?: number } | null
  > {
    const urls = await renderPngs();
    if (urls.length === 0) return null;
    if (template === "carousel") {
      const { pdf, Document, Page, Image } = await import("@react-pdf/renderer");
      const doc = createElement(
        Document,
        null,
        ...urls.map((u, i) =>
          createElement(
            Page,
            { key: i, size: [1080, 1080] as [number, number], style: { padding: 0 } },
            createElement(Image, { src: u, style: { width: "100%", height: "100%" } }),
          ),
        ),
      );
      const blob = await pdf(doc).toBlob();
      return { file: blob, filename: "carousel.pdf", kind: "CAROUSEL", pageCount: urls.length };
    }
    return { file: dataUrlToBlob(urls[0]), filename: "card.png", kind: "CARD" };
  }

  /** A friendly default name from the template + first words of content. */
  function defaultName(): string {
    const label = TEMPLATES.find((t) => t.id === template)?.label ?? "Visual";
    const text =
      template === "quote"
        ? quote
        : template === "banner"
          ? bannerTitle
          : template === "announcement"
            ? annHeadline
            : slides[0]?.heading || caption;
    const snip = snippet(text || "");
    return [label, snip, shortDate()].filter(Boolean).join(" · ");
  }

  async function persistDesign(
    name: string,
    mode: "new" | "replace",
  ): Promise<Asset | null> {
    const rendered = await renderFile();
    if (!rendered) return null;
    const config = buildConfig();
    if (mode === "replace" && editingAssetId) {
      const { data } = await assetApi.update(editingAssetId, {
        name,
        config,
        file: rendered.file,
        filename: rendered.filename,
        kind: rendered.kind,
        pageCount: rendered.pageCount,
      });
      return data;
    }
    const { data } = await assetApi.create({
      file: rendered.file,
      filename: rendered.filename,
      kind: rendered.kind,
      name,
      config,
      pageCount: rendered.pageCount,
    });
    return data;
  }

  function openSaveDialog() {
    // Pre-fill the original name when editing a saved asset; else a smart default.
    setNameInput(editingAssetId && initialAsset ? initialAsset.name : defaultName());
    setSaveOpen(true);
  }

  async function doSave(mode: "new" | "replace") {
    setExporting("save");
    try {
      const asset = await persistDesign(nameInput.trim() || defaultName(), mode);
      if (!asset) return;
      setSaveOpen(false);
      setEditingAssetId(asset.id);
      setBaseline(stableStringify(asset.config ?? buildConfig()));
      onSaved?.(asset);
      toast.success(mode === "replace" ? "Visual updated." : "Saved to your library.");
      if (embedded && onAttach) onAttach(asset);
    } catch {
      toast.error("Couldn't save. Is the backend running?");
    } finally {
      setExporting(null);
    }
  }

  async function handleApply() {
    setExporting("apply");
    try {
      const asset = await persistDesign(defaultName(), editingAssetId ? "replace" : "new");
      if (!asset) return;
      setEditingAssetId(asset.id);
      setBaseline(stableStringify(asset.config ?? buildConfig()));
      onSaved?.(asset);
      if (embedded && onAttach) {
        onAttach(asset);
        return;
      }
      const params = new URLSearchParams({ assetId: asset.id });
      if (template === "carousel" && caption) params.set("content", caption);
      router.push(`/editor?${params.toString()}`);
    } catch {
      toast.error("Couldn't apply to post.");
    } finally {
      setExporting(null);
    }
  }

  // ─── AI: write the card/slide copy ───
  // Priority: an explicitly typed topic wins; else seed from the post content;
  // else let the backend pick a strong topic (random).
  async function handleWriteAi() {
    setIsWriting(true);
    try {
      const typedTopic = aiTopic.trim();
      const content = !typedTopic ? seedContent?.trim() : undefined;
      const { data } = await aiApi.generateVisualContent({
        template,
        topic: typedTopic || undefined,
        content: content || undefined,
        slideCount: template === "carousel" ? slides.length : undefined,
      });
      const c = data.content as Record<string, unknown>;
      if (template === "quote") {
        if (c.quote) setQuote(String(c.quote));
        if (c.attribution) setAuthor(String(c.attribution));
      } else if (template === "banner") {
        if (c.title) setBannerTitle(String(c.title));
        if (c.subtitle) setBannerSubtitle(String(c.subtitle));
      } else if (template === "announcement") {
        if (c.headline) setAnnHeadline(String(c.headline));
        if (c.body) setAnnBody(String(c.body));
        if (c.cta) setAnnCta(String(c.cta));
      } else if (template === "carousel") {
        const s = Array.isArray(c.slides) ? (c.slides as Slide[]) : [];
        if (s.length) {
          setSlides(s.map((x) => ({ heading: String(x.heading ?? ""), body: String(x.body ?? "") })));
          setCurrent(0);
        }
        if (c.caption) setCaption(String(c.caption));
      }
      toast.success("AI drafted your content.");
    } catch {
      toast.error("AI request failed. Check the backend / API key.");
    } finally {
      setIsWriting(false);
    }
  }

  const isBusy = exporting !== null;
  const previewItem =
    template === "carousel" ? items[current] ?? items[0] : items[0];
  const isExportingFmt =
    exporting != null && ["png", "pdf", "pptx"].includes(exporting);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <Button
          variant="outline"
          onClick={handleApply}
          disabled={isBusy}
          size={embedded ? "sm" : "default"}
        >
          {exporting === "apply" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Send className="mr-2 h-4 w-4" />
          )}
          {embedded ? "Add to post" : "Apply"}
        </Button>
        <Button
          variant="outline"
          onClick={openSaveDialog}
          disabled={isBusy || (!!editingAssetId && !isDirty)}
          size={embedded ? "sm" : "default"}
          title={
            editingAssetId && !isDirty ? "No changes to save" : undefined
          }
        >
          {exporting === "save" ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Library className="mr-2 h-4 w-4" />
          )}
          Save
        </Button>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                className="gradient-primary text-white border-0"
                disabled={isBusy}
                size={embedded ? "sm" : "default"}
              />
            }
          >
            {isExportingFmt ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Download className="mr-2 h-4 w-4" />
            )}
            Export
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onClick={() => exportAs("png")}>
              <FileImage className="text-primary" />
              {template === "carousel" ? "PNG (per slide)" : "PNG image"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => exportAs("pdf")}>
              <FileText className="text-rose" />
              PDF {template === "carousel" ? "(carousel)" : "document"}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => exportAs("pptx")}>
              <Presentation className="text-amber" />
              PPTX slides
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Template selector */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TEMPLATES.map((tpl) => {
          const Icon = tpl.icon;
          const active = template === tpl.id;
          return (
            <button
              key={tpl.id}
              onClick={() => {
                setTemplate(tpl.id);
                setCurrent(0);
              }}
              className={cn(
                "flex items-center gap-3 rounded-xl border p-4 transition-all",
                active
                  ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                  : "border-border/50 bg-card/80 hover:border-border",
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-lg",
                  active ? "gradient-primary" : "bg-muted",
                )}
              >
                <Icon className={cn("h-5 w-5", active ? "text-white" : "text-muted-foreground")} />
              </div>
              <span className={cn("text-sm font-medium", active ? "text-primary" : "text-foreground")}>
                {tpl.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className={cn("grid gap-6", embedded ? "lg:grid-cols-1" : "lg:grid-cols-[1fr_340px]")}>
        {/* Preview */}
        <Card className="border-border/50 bg-card/80 overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Live Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="mx-auto w-full max-w-120">
              <Artboard
                item={previewItem}
                brandColor={brandColor}
                fontScale={fontScale}
                fontFamily={FONT_STACKS[fontFamily]}
              />
            </div>
            {template === "carousel" && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                  disabled={current === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs text-muted-foreground">
                  Slide {current + 1} / {slides.length}
                </span>
                <Button
                  variant="outline"
                  size="icon-sm"
                  onClick={() => setCurrent((c) => Math.min(slides.length - 1, c + 1))}
                  disabled={current === slides.length - 1}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Controls */}
        <div className="space-y-4">
          {/* AI */}
          <Card className="border-border/50 bg-card/80">
            <CardContent className="space-y-3 p-4">
              <Label className="text-xs">Write with AI</Label>
              <Input
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={
                  seedContent?.trim()
                    ? "Topic — leave empty to use your post…"
                    : "Topic (optional)…"
                }
                className="text-sm"
              />
              {seedContent?.trim() && !aiTopic.trim() && (
                <p className="text-[11px] text-muted-foreground">
                  Will generate from your post content.
                </p>
              )}
              <Button
                onClick={handleWriteAi}
                disabled={isWriting}
                className="w-full gradient-primary text-white border-0"
              >
                {isWriting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-2 h-4 w-4" />
                )}
                Generate content
              </Button>
              <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                <ImageOff className="h-3.5 w-3.5" />
                AI image generation — coming soon
              </div>
            </CardContent>
          </Card>

          {/* Content fields per template */}
          <Card className="border-border/50 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {template === "quote" && (
                <>
                  <Field label="Quote" value={quote} onChange={setQuote} textarea />
                  <Field label="Author" value={author} onChange={setAuthor} />
                </>
              )}
              {template === "banner" && (
                <>
                  <Field label="Title" value={bannerTitle} onChange={setBannerTitle} textarea />
                  <Field label="Subtitle" value={bannerSubtitle} onChange={setBannerSubtitle} />
                </>
              )}
              {template === "announcement" && (
                <>
                  <Field label="Badge" value={annCta} onChange={setAnnCta} />
                  <Field label="Headline" value={annHeadline} onChange={setAnnHeadline} textarea />
                  <Field label="Body" value={annBody} onChange={setAnnBody} textarea />
                </>
              )}
              {template === "carousel" && (
                <div className="space-y-3">
                  <div className="thin-scroll max-h-90 space-y-3 overflow-y-auto pr-1">
                    {slides.map((s, i) => (
                      <div key={i} className="rounded-lg border border-border/40 p-2.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            Slide {i + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setSlides((prev) => prev.filter((_, j) => j !== i));
                              setCurrent(0);
                            }}
                            className="text-muted-foreground hover:text-rose"
                            disabled={slides.length <= 1}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <Input
                          value={s.heading}
                          onChange={(e) =>
                            setSlides((prev) =>
                              prev.map((x, j) => (j === i ? { ...x, heading: e.target.value } : x)),
                            )
                          }
                          placeholder="Heading"
                          className="h-8 text-sm"
                        />
                        <Textarea
                          value={s.body}
                          onChange={(e) =>
                            setSlides((prev) =>
                              prev.map((x, j) => (j === i ? { ...x, body: e.target.value } : x)),
                            )
                          }
                          placeholder="Body"
                          className="min-h-14 text-sm"
                        />
                      </div>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setSlides((prev) => [...prev, { heading: "", body: "" }])}
                  >
                    <Plus className="mr-1.5 h-3.5 w-3.5" />
                    Add slide
                  </Button>
                  <Field label="Post caption (optional)" value={caption} onChange={setCaption} textarea />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Style */}
          <Card className="border-border/50 bg-card/80">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Style</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs">Brand color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="h-8 w-8 cursor-pointer rounded-md border border-border/50"
                    aria-label="Brand color"
                  />
                  <Input
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="flex-1 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">
                  Font size ({Math.round(fontScale * 100)}%)
                </Label>
                <Slider
                  value={[fontScale]}
                  onValueChange={(v) => setFontScale(Array.isArray(v) ? v[0] : v)}
                  min={0.7}
                  max={1.4}
                  step={0.05}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Font</Label>
                <Select value={fontFamily} onValueChange={(v) => setFontFamily(v ?? "sans")}>
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {FONT_OPTIONS.map((o) => (
                      <SelectItem
                        key={o.value}
                        value={o.value}
                        style={{ fontFamily: FONT_STACKS[o.value] }}
                      >
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Off-screen export stack — every page rendered at the design size */}
      <div className="pointer-events-none fixed -left-750 top-0" aria-hidden>
        {items.map((item, i) => (
          <div
            key={i}
            ref={(el) => {
              exportRefs.current[i] = el;
            }}
            style={{ width: refWidth(template) }}
          >
            <Artboard
              item={item}
              brandColor={brandColor}
              fontScale={fontScale}
              fontFamily={FONT_STACKS[fontFamily]}
            />
          </div>
        ))}
      </div>

      {/* Save dialog — name + (replace vs save-as-new when editing) */}
      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent className="sm:max-w-105">
          <DialogHeader>
            <DialogTitle>{editingAssetId ? "Save changes" : "Save to library"}</DialogTitle>
            <DialogDescription>
              {editingAssetId
                ? "Replace the original asset, or keep it and save these changes as a new asset."
                : "Give your visual a clear name so it's easy to find in My assets."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-1">
            <Label htmlFor="asset-name">Name</Label>
            <Input
              id="asset-name"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder={defaultName()}
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setSaveOpen(false)} disabled={isBusy}>
              Cancel
            </Button>
            {editingAssetId && (
              <Button
                variant="outline"
                onClick={() => doSave("new")}
                disabled={isBusy}
              >
                {exporting === "save" ? (
                  <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="mr-1.5 h-3.5 w-3.5" />
                )}
                Save as new
              </Button>
            )}
            <Button
              className="gradient-primary border-0 text-white"
              onClick={() => doSave(editingAssetId ? "replace" : "new")}
              disabled={isBusy}
            >
              {exporting === "save" ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="mr-1.5 h-3.5 w-3.5" />
              )}
              {editingAssetId ? "Replace original" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  textarea,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  textarea?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {textarea ? (
        <Textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="min-h-16 text-sm"
        />
      ) : (
        <Input value={value} onChange={(e) => onChange(e.target.value)} className="h-8 text-sm" />
      )}
    </div>
  );
}
