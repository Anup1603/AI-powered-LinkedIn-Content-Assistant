"use client";

import { useEffect, useRef, useState } from "react";
import { GalleryHorizontalEnd, ImageOff } from "lucide-react";
import type { Asset } from "@/lib/api/assets";
import {
  Artboard,
  FONT_STACKS,
  configToItems,
  isWide,
  refWidth,
  type DesignConfig,
  type RenderItem,
} from "./artboard";

/**
 * Renders an Artboard at its native design width and scales it down to fit the
 * card. Keeps the fixed px font sizes proportional regardless of card size, so
 * banners aren't cropped (the old object-cover bug) and carousels show their
 * real first slide instead of a placeholder icon.
 */
function ScaledArtboard({
  item,
  brandColor,
  fontScale,
  fontFamily,
}: {
  item: RenderItem;
  brandColor: string;
  fontScale: number;
  fontFamily: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const wide = isWide(item.template);
  const w = refWidth(item.template);
  const h = wide ? Math.round((w * 627) / 1200) : w;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / w);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div
      ref={ref}
      className="relative w-full overflow-hidden"
      style={{ aspectRatio: wide ? "1200 / 627" : "1 / 1" }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: w,
          height: h,
          transform: `scale(${scale})`,
          transformOrigin: "top left",
        }}
      >
        <Artboard
          item={item}
          brandColor={brandColor}
          fontScale={fontScale}
          fontFamily={fontFamily}
        />
      </div>
    </div>
  );
}

/**
 * Faithful preview of a saved Visual Studio asset, rendered from its stored
 * config (no dependency on the rasterised file / object-cover cropping).
 * Falls back to the stored image for legacy CARD assets without a config.
 */
export function AssetThumbnail({ asset }: { asset: Asset }) {
  const config = asset.config as Partial<DesignConfig> | null;
  const items = config ? configToItems(config) : [];
  const item = items[0] ?? null;

  if (!item) {
    if (asset.kind === "CARD" && asset.url) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset.url}
          alt={asset.name}
          className="h-full w-full object-cover"
        />
      );
    }
    return (
      <div className="flex flex-col items-center gap-1 text-muted-foreground">
        <ImageOff className="h-8 w-8" />
        <span className="text-[10px]">No preview</span>
      </div>
    );
  }

  const brandColor = config?.brandColor ?? "#6366f1";
  const fontScale = config?.fontScale ? Number(config.fontScale) : 1;
  const fontFamily = FONT_STACKS[config?.fontFamily ?? "sans"] ?? FONT_STACKS.sans;
  const slideCount =
    item.template === "carousel"
      ? asset.pageCount ?? item.total ?? items.length
      : 0;

  return (
    <div className="relative h-full w-full">
      <div className="flex h-full w-full items-center justify-center p-2">
        <ScaledArtboard
          item={item}
          brandColor={brandColor}
          fontScale={fontScale}
          fontFamily={fontFamily}
        />
      </div>
      {slideCount > 0 && (
        <span className="absolute bottom-1.5 right-1.5 flex items-center gap-1 rounded-full bg-foreground/80 px-2 py-0.5 text-[9px] font-semibold text-background">
          <GalleryHorizontalEnd className="h-2.5 w-2.5" />
          {slideCount}
        </span>
      )}
    </div>
  );
}
