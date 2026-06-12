"use client";

import { Quote, Flag, Megaphone, GalleryHorizontalEnd } from "lucide-react";
import { cn } from "@/lib/utils";

export type Template = "quote" | "banner" | "announcement" | "carousel";

export const TEMPLATES: { id: Template; label: string; icon: typeof Quote }[] = [
  { id: "quote", label: "Quote Card", icon: Quote },
  { id: "announcement", label: "Announcement", icon: Megaphone },
  { id: "banner", label: "Banner", icon: Flag },
  { id: "carousel", label: "Carousel", icon: GalleryHorizontalEnd },
];

export const INK = "#1f2430";
export const SUBINK = "#51586b";

export interface Slide {
  heading: string;
  body: string;
}

/** Each "page" we render → PNG → PDF/PPTX. */
export interface RenderItem {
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

export function isWide(t: Template) {
  return t === "banner";
}
export function targetWidth(t: Template) {
  return isWide(t) ? 1200 : 1080;
}
/** Off-screen reference width used when rasterising a design to PNG. */
export function refWidth(t: Template) {
  return isWide(t) ? 600 : 480;
}

export const FONT_STACKS: Record<string, string> = {
  sans: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
  serif: "Georgia, 'Times New Roman', serif",
  display: "'Trebuchet MS', 'Segoe UI', system-ui, sans-serif",
  mono: "ui-monospace, 'Courier New', monospace",
};
export const FONT_OPTIONS = [
  { value: "sans", label: "Sans" },
  { value: "serif", label: "Serif" },
  { value: "display", label: "Display" },
  { value: "mono", label: "Mono" },
];

/** A fixed-color, theme-independent artboard (used for preview + export). */
export function Artboard({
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
          <div
            className="h-1 w-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${brandColor}, transparent)` }}
          />
        </>
      )}

      {t === "carousel" && (
        <>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold" style={{ color: brandColor }}>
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
          <div
            className="h-1 w-full rounded-full"
            style={{ background: `linear-gradient(90deg, ${brandColor}, transparent)` }}
          />
        </>
      )}
    </div>
  );
}

/** The editable spec persisted in Asset.config when a design is saved. */
export interface DesignConfig {
  template: Template;
  brandColor: string;
  fontScale: number;
  fontFamily: string;
  quote: string;
  author: string;
  bannerTitle: string;
  bannerSubtitle: string;
  annHeadline: string;
  annBody: string;
  annCta: string;
  slides: Slide[];
  caption: string;
}

/** Reconstruct the render items (pages) for a saved design config. */
export function configToItems(c: Partial<DesignConfig>): RenderItem[] {
  const template = (c.template as Template) ?? "quote";
  switch (template) {
    case "quote":
      return [{ template, quote: c.quote ?? "", author: c.author ?? "" }];
    case "banner":
      return [
        {
          template,
          title: c.bannerTitle ?? "",
          subtitle: c.bannerSubtitle ?? "",
        },
      ];
    case "announcement":
      return [
        {
          template,
          headline: c.annHeadline ?? "",
          body: c.annBody ?? "",
          cta: c.annCta ?? "",
        },
      ];
    case "carousel": {
      const slides = Array.isArray(c.slides) ? c.slides : [];
      const list = slides.length ? slides : [{ heading: "", body: "" }];
      return list.map((s, i) => ({
        template,
        heading: s.heading,
        body: s.body,
        index: i,
        total: list.length,
      }));
    }
    default:
      return [];
  }
}
