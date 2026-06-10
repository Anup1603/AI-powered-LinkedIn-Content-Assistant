"use client";

import { createElement, useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toPng } from "html-to-image";
import {
  Palette,
  Download,
  Quote,
  Flag,
  Megaphone,
  GalleryHorizontalEnd,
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
  PencilRuler,
  Send,
  ImageOff,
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
import { toast } from "sonner";
import { aiApi } from "@/lib/api/ai";
import { assetApi, dataUrlToBlob, type Asset } from "@/lib/api/assets";
import { useConfirm } from "@/components/shared/confirm-dialog";
import { cn } from "@/lib/utils";

type Template = "quote" | "banner" | "announcement" | "carousel";
type ExportFmt = "png" | "pdf" | "pptx";

const TEMPLATES: { id: Template; label: string; icon: typeof Quote }[] = [
  { id: "quote", label: "Quote Card", icon: Quote },
  { id: "announcement", label: "Announcement", icon: Megaphone },
  { id: "banner", label: "Banner", icon: Flag },
  { id: "carousel", label: "Carousel", icon: GalleryHorizontalEnd },
];

const INK = "#1f2430";
const SUBINK = "#51586b";

interface Slide {
  heading: string;
  body: string;
}

// Each "page" we render → PNG → PDF/PPTX.
interface RenderItem {
  template: Template;
  // quote
  quote?: string;
  author?: string;
  // banner
  title?: string;
  subtitle?: string;
  // announcement
  headline?: string;
  body?: string;
  cta?: string;
  // carousel
  heading?: string;
  index?: number;
  total?: number;
}

function isWide(t: Template) {
  return t === "banner";
}
function targetWidth(t: Template) {
  return isWide(t) ? 1200 : 1080;
}

const FONT_STACKS: Record<string, string> = {
  sans: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  display: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
  mono: "ui-monospace, 'Courier New', monospace",
};
const FONT_OPTIONS = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
  { value: "display", label: "Display" },
  { value: "mono", label: "Mono" },
];

/** A fixed-color, theme-independent artboard (forwarded ref for export). */
function Artboard({
  item,
  brandColor,
  fontScale = 1,
  fontFamily,
}: {
  item: RenderItem;
  brandColor: string;
  fontScale?: number;
  fontFamily?: string;
}) {
  const bg = `linear-gradient(135deg, color-mix(in srgb, ${brandColor} 16%, #ffffff), #ffffff)`;
  const border = `1px solid color-mix(in srgb, ${brandColor} 28%, #ffffff)`;
  const t = item.template;
  const fs = (n: number) => Math.round(n * fontScale);

  return (
    <div
      className={cn(
        "relative flex w-full flex-col justify-between overflow-hidden rounded-2xl p-10",
        isWide(t) ? "aspect-1200/627" : "aspect-square",
      )}
      style={{ background: bg, border, fontFamily }}
    >
      {t === "quote" && (
        <>
          <Quote className="h-10 w-10 opacity-30" style={{ color: brandColor }} />
          <div className="flex flex-1 items-center text-center">
            <p
              className="w-full font-semibold leading-tight"
              style={{ fontSize: fs(30), color: INK }}
            >
              &ldquo;{item.quote}&rdquo;
            </p>
          </div>
          <div className="flex items-center justify-center gap-3">
            <span className="text-sm font-medium" style={{ color: INK }}>
              {item.author}
            </span>
          </div>
        </>
      )}

      {t === "banner" && (
        <div className="flex flex-1 flex-col justify-center gap-4">
          <span
            className="text-xs font-bold uppercase tracking-[0.2em]"
            style={{ color: brandColor }}
          >
            {item.subtitle}
          </span>
          <p
            className="font-bold leading-tight line-clamp-3"
            style={{ fontSize: fs(44), color: INK }}
          >
            {item.title}
          </p>
          <div className="h-1.5 w-28 rounded-full" style={{ background: brandColor }} />
        </div>
      )}

      {t === "announcement" && (
        <>
          {item.cta ? (
            <span
              className="self-start rounded-full px-3 py-1 text-xs font-bold text-white"
              style={{ background: brandColor }}
            >
              {item.cta}
            </span>
          ) : (
            <span />
          )}
          <div className="flex flex-1 flex-col justify-center gap-3">
            <p
              className="font-bold leading-tight"
              style={{ fontSize: fs(36), color: INK }}
            >
              {item.headline}
            </p>
            <p style={{ fontSize: fs(17), color: SUBINK }}>{item.body}</p>
          </div>
          <div className="h-1 w-full rounded-full" style={{ background: `linear-gradient(90deg, ${brandColor}, transparent)` }} />
        </>
      )}

      {t === "carousel" && (
        <>
          <div className="flex items-center justify-between">
            <span
              className="text-sm font-bold"
              style={{ color: brandColor }}
            >
              {(item.index ?? 0) + 1} / {item.total ?? 1}
            </span>
            <GalleryHorizontalEnd className="h-5 w-5" style={{ color: brandColor }} />
          </div>
          <div className="flex flex-1 flex-col justify-center gap-3">
            <p
              className="font-bold leading-tight"
              style={{ fontSize: fs(34), color: INK }}
            >
              {item.heading}
            </p>
            <p style={{ fontSize: fs(18), color: SUBINK }}>{item.body}</p>
          </div>
          <div className="h-1 w-full rounded-full" style={{ background: `linear-gradient(90deg, ${brandColor}, transparent)` }} />
        </>
      )}
    </div>
  );
}

export default function VisualStudioPage() {
  const router = useRouter();
  const [view, setView] = useState<"design" | "library">("design");
  const [template, setTemplate] = useState<Template>("quote");
  const [brandColor, setBrandColor] = useState("#6366f1");
  const [fontScale, setFontScale] = useState(1);
  const [fontFamily, setFontFamily] = useState("sans");

  // content
  const [quote, setQuote] = useState("The best time to build is when no one is watching.");
  const [author, setAuthor] = useState("Anup Shaw.");
  const [bannerTitle, setBannerTitle] = useState("We're hiring a founding engineer");
  const [bannerSubtitle, setBannerSubtitle] = useState("Join the team");
  const [annHeadline, setAnnHeadline] = useState("We raised our seed round");
  const [annBody, setAnnBody] = useState("Grateful for the partners betting on us early.");
  const [annCta, setAnnCta] = useState("Announcement");
  const [slides, setSlides] = useState<Slide[]>([
    { heading: "Lesson 1", body: "Ship in small slices, not big bangs." },
    { heading: "Lesson 2", body: "Your tests are the migration plan." },
    { heading: "Lesson 3", body: "Momentum beats perfection." },
  ]);
  const [caption, setCaption] = useState("");
  const [current, setCurrent] = useState(0);

  const [isWriting, setIsWriting] = useState(false);
  const [aiTopic, setAiTopic] = useState("");
  const [exporting, setExporting] = useState<ExportFmt | "save" | "apply" | null>(null);

  const [library, setLibrary] = useState<Asset[]>([]);
  const exportRefs = useRef<(HTMLDivElement | null)[]>([]);
  const { confirm, dialog: confirmDialog } = useConfirm();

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
        // Single image → download; multiple → download each.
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

  // ─── Save current design to the asset library ───
  async function saveToLibrary(): Promise<Asset | null> {
    const urls = await renderPngs();
    if (urls.length === 0) return null;
    const config = {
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
    };
    const name = TEMPLATES.find((t) => t.id === template)?.label ?? "Visual";

    if (template === "carousel") {
      // Multi-page → PDF document asset.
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
      const { data } = await assetApi.create({
        file: blob,
        filename: "carousel.pdf",
        kind: "CAROUSEL",
        name,
        config,
        pageCount: urls.length,
      });
      return data;
    }

    const { data } = await assetApi.create({
      file: dataUrlToBlob(urls[0]),
      filename: "card.png",
      kind: "CARD",
      name,
      config,
    });
    return data;
  }

  async function handleSave() {
    setExporting("save");
    try {
      await saveToLibrary();
      toast.success("Saved to your library.");
      loadLibrary();
    } catch {
      toast.error("Couldn't save. Is the backend running?");
    } finally {
      setExporting(null);
    }
  }

  async function handleApplyToPost() {
    setExporting("apply");
    try {
      const asset = await saveToLibrary();
      if (!asset) return;
      const params = new URLSearchParams({ assetId: asset.id });
      if (template === "carousel" && caption) params.set("content", caption);
      router.push(`/editor?${params.toString()}`);
    } catch {
      toast.error("Couldn't apply to post.");
      setExporting(null);
    }
  }

  // ─── AI: write the card/slide copy ───
  async function handleWriteAi() {
    setIsWriting(true);
    try {
      const { data } = await aiApi.generateVisualContent({
        template,
        topic: aiTopic.trim() || undefined,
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

  // ─── Library ───
  const loadLibrary = useCallback(async () => {
    try {
      const { data } = await assetApi.list();
      setLibrary(data.filter((a) => a.kind === "CARD" || a.kind === "CAROUSEL"));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    if (view === "library") loadLibrary();
  }, [view, loadLibrary]);

  function reopen(asset: Asset) {
    const c = asset.config as Record<string, unknown> | null;
    if (!c) {
      toast.message("This asset has no editable config.");
      return;
    }
    setTemplate((c.template as Template) ?? "quote");
    setBrandColor((c.brandColor as string) ?? "#6366f1");
    if (c.fontScale) setFontScale(Number(c.fontScale));
    if (c.fontFamily) setFontFamily(String(c.fontFamily));
    if (c.quote) setQuote(String(c.quote));
    if (c.author) setAuthor(String(c.author));
    if (c.bannerTitle) setBannerTitle(String(c.bannerTitle));
    if (c.bannerSubtitle) setBannerSubtitle(String(c.bannerSubtitle));
    if (c.annHeadline) setAnnHeadline(String(c.annHeadline));
    if (c.annBody) setAnnBody(String(c.annBody));
    if (c.annCta) setAnnCta(String(c.annCta));
    if (Array.isArray(c.slides)) setSlides(c.slides as Slide[]);
    if (c.caption) setCaption(String(c.caption));
    setCurrent(0);
    setView("design");
  }

  async function applyAssetToPost(asset: Asset) {
    router.push(`/editor?assetId=${asset.id}`);
  }

  async function deleteAsset(asset: Asset) {
    const inUse = !!asset.postId;
    const ok = await confirm({
      title: "Delete this visual?",
      description: inUse
        ? "This visual is attached to a post — deleting it removes it from that post too."
        : "This permanently removes the saved visual from your library.",
      confirmLabel: "Delete",
    });
    if (!ok) return;
    setLibrary((prev) => prev.filter((a) => a.id !== asset.id));
    await assetApi.remove(asset.id).catch(() => undefined);
  }

  const isBusy = exporting !== null;
  const previewItem = template === "carousel" ? items[current] ?? items[0] : items[0];

  return (
    <div className="mx-auto max-w-7xl">
      {/* Sticky header */}
      <div className="sticky top-0 z-20 border-b border-border/50 bg-background/95 px-6 py-4 backdrop-blur lg:px-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-foreground">
            <Palette className="h-6 w-6 text-primary" />
            Visual Studio
          </h1>
          <p className="text-sm text-muted-foreground">
            Branded visuals & carousels — exports keep their look in any theme.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex rounded-lg border border-border/50 bg-card p-0.5">
            <button
              onClick={() => setView("design")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium",
                view === "design" ? "bg-primary/10 text-primary" : "text-muted-foreground",
              )}
            >
              <PencilRuler className="h-3.5 w-3.5" />
              Design
            </button>
            <button
              onClick={() => setView("library")}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium",
                view === "library" ? "bg-primary/10 text-primary" : "text-muted-foreground",
              )}
            >
              <Library className="h-3.5 w-3.5" />
              My assets
            </button>
          </div>
          {view === "design" && (
            <div className="grid grid-cols-3 gap-2 sm:flex sm:items-center">
              <Button
                variant="outline"
                onClick={handleApplyToPost}
                disabled={isBusy}
                className="w-full justify-center sm:w-auto"
              >
                {exporting === "apply" ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Send className="mr-2 h-4 w-4" />
                )}
                Apply
              </Button>
              <Button
                variant="outline"
                onClick={handleSave}
                disabled={isBusy}
                className="w-full justify-center sm:w-auto"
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
                      className="w-full justify-center gradient-primary text-white border-0 sm:w-auto"
                      disabled={isBusy}
                    />
                  }
                >
                  {exporting && ["png", "pdf", "pptx"].includes(exporting) ? (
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
          )}
        </div>
      </div>
      </div>

      {/* Scrollable content */}
      <div className="px-6 py-6 lg:px-8 space-y-6">
      {view === "library" ? (
        <LibraryGrid
          assets={library}
          onReopen={reopen}
          onApply={applyAssetToPost}
          onDelete={deleteAsset}
        />
      ) : (
        <>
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

          <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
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
                    placeholder="Topic (optional)…"
                    className="text-sm"
                  />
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
                      onValueChange={(v) =>
                        setFontScale(Array.isArray(v) ? v[0] : v)
                      }
                      min={0.7}
                      max={1.4}
                      step={0.05}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs">Font</Label>
                    <Select
                      value={fontFamily}
                      onValueChange={(v) => setFontFamily(v ?? "sans")}
                    >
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
        </>
      )}
      </div>

      {/* Off-screen export stack — every page rendered at the design size */}
      <div className="pointer-events-none fixed -left-750 top-0" aria-hidden>
        {items.map((item, i) => (
          <div
            key={i}
            ref={(el) => {
              exportRefs.current[i] = el;
            }}
            style={{ width: isWide(template) ? 600 : 480 }}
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

      {confirmDialog}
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

function LibraryGrid({
  assets,
  onReopen,
  onApply,
  onDelete,
}: {
  assets: Asset[];
  onReopen: (a: Asset) => void;
  onApply: (a: Asset) => void;
  onDelete: (asset: Asset) => void;
}) {
  if (assets.length === 0) {
    return (
      <Card className="border-dashed border-border/50 bg-card/40">
        <CardContent className="flex flex-col items-center justify-center py-16 text-center">
          <Library className="mb-3 h-10 w-10 text-muted-foreground/40" />
          <h3 className="text-sm font-semibold">No saved visuals yet</h3>
          <p className="mt-1 max-w-xs text-xs text-muted-foreground">
            Design a card or carousel and click Save to keep it here.
          </p>
        </CardContent>
      </Card>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {assets.map((asset) => (
        <Card key={asset.id} className="group overflow-hidden border-border/50 bg-card/80">
          <div className="relative flex aspect-square items-center justify-center bg-muted/40">
            {asset.postId && (
              <span className="absolute left-2 top-2 z-10 rounded-full bg-primary/90 px-2 py-0.5 text-[9px] font-semibold text-white">
                In use
              </span>
            )}
            {asset.kind === "CARD" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={asset.url} alt={asset.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-1 text-muted-foreground">
                <GalleryHorizontalEnd className="h-8 w-8" />
                <span className="text-[10px]">{asset.pageCount ?? 1} slides</span>
              </div>
            )}
          </div>
          <CardContent className="space-y-2 p-3">
            <p className="truncate text-xs font-medium" title={asset.name}>
              {asset.name}
            </p>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" className="h-7 flex-1 text-[11px]" onClick={() => onReopen(asset)}>
                Edit
              </Button>
              <Button
                size="sm"
                className="h-7 flex-1 gradient-primary border-0 text-[11px] text-white"
                onClick={() => onApply(asset)}
              >
                Apply
              </Button>
              <button
                onClick={() => onDelete(asset)}
                className="rounded p-1.5 text-muted-foreground hover:text-rose"
                title="Delete"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
