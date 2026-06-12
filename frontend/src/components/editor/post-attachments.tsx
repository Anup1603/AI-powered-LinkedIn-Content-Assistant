"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Paperclip,
  Upload,
  X,
  FileText,
  Presentation,
  Loader2,
  Download,
  Palette,
  Images,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { assetApi, type Asset, type AssetKind } from "@/lib/api/assets";
import { useConfirm } from "@/components/shared/confirm-dialog";
import { VisualDesigner } from "@/components/visual-studio/visual-designer";
import { AssetPickerDialog } from "@/components/editor/asset-picker-dialog";
import { cn } from "@/lib/utils";

function kindFromMime(mime: string): AssetKind | null {
  if (mime.startsWith("image/")) return "IMAGE";
  if (mime === "application/pdf") return "PDF";
  if (mime.includes("presentationml") || mime.includes("powerpoint")) return "PPTX";
  return null;
}

interface PostAttachmentsProps {
  /** Current saved post id (undefined for an unsaved new draft). */
  postId?: string;
  /** Persist the draft if needed and return its id (or null if it can't save). */
  onRequirePost: () => Promise<string | null>;
  /** Asset to attach from a Visual Studio "Apply to Post" hand-off. */
  pendingAssetId?: string;
  /** Current post body — seeds AI generation in the Create-visual drawer. */
  postContent?: string;
}

export function PostAttachments({
  postId,
  onRequirePost,
  pendingAssetId,
  postContent,
}: PostAttachmentsProps) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [designOpen, setDesignOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const refresh = useCallback(async (pid: string) => {
    try {
      const { data } = await assetApi.list({ postId: pid });
      setAssets(data);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    function load() {
      if (postId) refresh(postId);
    }
    load();
  }, [postId, refresh]);

  // Show the handed-off asset immediately (it links to the post on save).
  useEffect(() => {
    let active = true;
    if (pendingAssetId) {
      assetApi
        .get(pendingAssetId)
        .then(({ data }) => {
          if (!active) return;
          setAssets((prev) =>
            prev.some((a) => a.id === data.id) ? prev : [data, ...prev],
          );
        })
        .catch(() => undefined);
    }
    return () => {
      active = false;
    };
  }, [pendingAssetId]);

  // Once the post has an id, link any not-yet-attached assets to it.
  useEffect(() => {
    if (!postId) return;
    const orphans = assets.filter((a) => a.postId !== postId);
    if (orphans.length === 0) return;
    (async () => {
      await Promise.all(
        orphans.map((a) =>
          assetApi.update(a.id, { postId }).catch(() => undefined),
        ),
      );
      refresh(postId);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId, assets.length]);

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const pid = postId ?? (await onRequirePost());
      if (!pid) {
        toast.error("Add content and save the draft before attaching files.");
        return;
      }
      for (const file of Array.from(files)) {
        const kind = kindFromMime(file.type);
        if (!kind) {
          toast.error(`Unsupported file: ${file.name}`);
          continue;
        }
        await assetApi.create({
          file,
          filename: file.name,
          kind,
          name: file.name,
          postId: pid,
        });
      }
      await refresh(pid);
      toast.success("Attached.");
    } catch {
      toast.error("Upload failed.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  // A visual designed in the drawer is created (orphan) then linked to the post.
  async function handleCreatedVisual(asset: Asset) {
    setDesignOpen(false);
    const pid = postId ?? (await onRequirePost());
    if (!pid) {
      setAssets((prev) =>
        prev.some((a) => a.id === asset.id) ? prev : [asset, ...prev],
      );
      toast.message("Visual saved — save the draft to attach it.");
      return;
    }
    await assetApi.update(asset.id, { postId: pid }).catch(() => undefined);
    await refresh(pid);
    toast.success("Visual added to your post.");
  }

  async function remove(asset: Asset) {
    const ok = await confirm({
      title: "Remove attachment?",
      description: `“${asset.name}” will be detached from this post and deleted.`,
      confirmLabel: "Remove",
    });
    if (!ok) return;
    setAssets((prev) => prev.filter((a) => a.id !== asset.id));
    await assetApi.remove(asset.id).catch(() => undefined);
  }

  return (
    <>
    <Card className="border-border/50 bg-card/80">
      <CardContent className="space-y-3 p-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            <Paperclip className="h-3.5 w-3.5" />
            Attachments
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => setPickerOpen(true)}
            >
              <Images className="mr-1.5 h-3 w-3" />
              My assets
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => setDesignOpen(true)}
            >
              <Palette className="mr-1.5 h-3 w-3" />
              Create visual
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
            >
              {busy ? (
                <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
              ) : (
                <Upload className="mr-1.5 h-3 w-3" />
              )}
              Upload
            </Button>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,application/pdf,.pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {assets.length === 0 ? (
          <div
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border/40 bg-background/30 py-6 text-center transition-colors",
              dragOver && "border-primary/50 bg-primary/5",
            )}
          >
            <Upload className="mb-1.5 h-5 w-5 text-muted-foreground/50" />
            <p className="text-xs text-muted-foreground">
              Drag &amp; drop or click to upload images, PDFs, or PPTX
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="group relative overflow-hidden rounded-lg border border-border/40 bg-background/50"
              >
                <div className="flex aspect-video items-center justify-center">
                  {asset.kind === "IMAGE" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={asset.url}
                      alt={asset.name}
                      className="h-full w-full object-cover"
                    />
                  ) : asset.kind === "PPTX" ? (
                    <Presentation className="h-7 w-7 text-amber" />
                  ) : (
                    <FileText className="h-7 w-7 text-rose" />
                  )}
                </div>
                <div className="flex items-center justify-between gap-1 border-t border-border/40 px-2 py-1">
                  <span className="truncate text-[10px]" title={asset.name}>
                    {asset.name}
                  </span>
                  <div className="flex shrink-0 items-center">
                    <a
                      href={asset.url}
                      download={asset.name}
                      className="rounded p-1 text-muted-foreground hover:text-primary"
                      title="Download"
                    >
                      <Download className="h-3 w-3" />
                    </a>
                    <button
                      type="button"
                      onClick={() => remove(asset)}
                      className="rounded p-1 text-muted-foreground hover:text-rose"
                      title="Remove"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                </div>
                {asset.pageCount ? (
                  <span className="absolute left-1 top-1 rounded bg-black/60 px-1.5 py-0.5 text-[9px] font-semibold text-white">
                    {asset.pageCount}p
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        )}

        <p className="text-[10px] text-muted-foreground">
          LinkedIn publishing is manual in Phase 1 — download attachments and
          upload them with your post.
        </p>
      </CardContent>
    </Card>

    {/* Create-visual drawer — embeds the full Visual Studio designer */}
    <Sheet open={designOpen} onOpenChange={setDesignOpen}>
      <SheetContent
        side="right"
        className="gap-0 overflow-y-auto p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-none data-[side=right]:lg:max-w-4xl"
      >
        <SheetHeader className="border-b border-border/50">
          <SheetTitle className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            Create a visual
          </SheetTitle>
          <SheetDescription>
            Design a branded image, banner, announcement, or carousel and add it
            straight to this post.
          </SheetDescription>
        </SheetHeader>
        <div className="p-4">
          {designOpen && (
            <VisualDesigner
              embedded
              seedContent={postContent}
              onAttach={handleCreatedVisual}
            />
          )}
        </div>
      </SheetContent>
    </Sheet>

    {/* Pick from previously created/uploaded assets — attaches copies. */}
    <AssetPickerDialog
      open={pickerOpen}
      onOpenChange={setPickerOpen}
      currentPostId={postId}
      onRequirePost={onRequirePost}
      onAttached={(pid) => refresh(pid)}
    />

    {confirmDialog}
    </>
  );
}
