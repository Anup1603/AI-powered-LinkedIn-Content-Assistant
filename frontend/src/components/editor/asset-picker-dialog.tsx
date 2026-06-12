"use client";

import { useEffect, useState } from "react";
import { Check, FileText, Images, Loader2, Presentation } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { assetApi, type Asset } from "@/lib/api/assets";
import { AssetThumbnail } from "@/components/visual-studio/asset-thumbnail";
import { cn } from "@/lib/utils";

interface AssetPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Post the chosen assets are attached to (undefined for an unsaved draft). */
  currentPostId?: string;
  /** Persist the draft if needed and return its id (or null if it can't save). */
  onRequirePost: () => Promise<string | null>;
  /** Called after copies are created so the editor can refresh its list. */
  onAttached: (postId: string) => void;
}

/**
 * Lets the user pick assets they created earlier and attach COPIES to the
 * current post. Copying (fetch the rendered file → re-upload with its design
 * config) keeps the original asset — and any post it's already on — untouched.
 */
export function AssetPickerDialog({
  open,
  onOpenChange,
  currentPostId,
  onRequirePost,
  onAttached,
}: AssetPickerDialogProps) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [attaching, setAttaching] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    setLoading(true);
    setSelected(new Set());
    assetApi
      .list()
      .then(({ data }) => {
        if (!active) return;
        // Hide anything already attached to this post to avoid obvious dupes.
        setAssets(
          currentPostId
            ? data.filter((a) => a.postId !== currentPostId)
            : data,
        );
      })
      .catch(() => {
        if (active) toast.error("Couldn't load your assets.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, currentPostId]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function attachSelected() {
    if (selected.size === 0) return;
    setAttaching(true);
    try {
      const pid = currentPostId ?? (await onRequirePost());
      if (!pid) {
        toast.error("Add content and save the draft before attaching.");
        return;
      }
      const chosen = assets.filter((a) => selected.has(a.id));
      let ok = 0;
      for (const asset of chosen) {
        try {
          const res = await fetch(asset.url);
          if (!res.ok) throw new Error("fetch failed");
          const blob = await res.blob();
          await assetApi.create({
            file: blob,
            filename: asset.name,
            kind: asset.kind,
            name: asset.name,
            postId: pid,
            config: asset.config ?? undefined,
            pageCount: asset.pageCount ?? undefined,
          });
          ok += 1;
        } catch {
          toast.error(`Couldn't attach “${asset.name}”.`);
        }
      }
      if (ok > 0) {
        onAttached(pid);
        toast.success(`Attached ${ok} asset${ok > 1 ? "s" : ""}.`);
        onOpenChange(false);
      }
    } finally {
      setAttaching(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Images className="h-4 w-4 text-primary" />
            My assets
          </DialogTitle>
          <DialogDescription>
            Attach a copy of something you created earlier — the original stays
            in your library and on any post it&apos;s already on.
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-[55vh] min-h-[180px] overflow-y-auto">
          {loading ? (
            <div className="flex h-44 items-center justify-center text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : assets.length === 0 ? (
            <div className="flex h-44 flex-col items-center justify-center gap-1.5 px-6 text-center text-sm text-muted-foreground">
              <Images className="h-8 w-8 opacity-40" />
              No assets yet — create one in Visual Studio or upload a file.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {assets.map((asset) => {
                const isSel = selected.has(asset.id);
                return (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() => toggle(asset.id)}
                    aria-pressed={isSel}
                    className={cn(
                      "group relative overflow-hidden rounded-lg border bg-background/50 text-left transition-colors",
                      isSel
                        ? "border-primary ring-2 ring-primary/40"
                        : "border-border/50 hover:border-primary/40",
                    )}
                  >
                    <div className="flex aspect-video items-center justify-center overflow-hidden bg-muted/40">
                      {asset.kind === "CARD" || asset.kind === "CAROUSEL" ? (
                        <AssetThumbnail asset={asset} />
                      ) : asset.kind === "IMAGE" ? (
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
                    <div
                      className="truncate border-t border-border/40 px-2 py-1 text-[10px]"
                      title={asset.name}
                    >
                      {asset.name}
                    </div>
                    {isSel && (
                      <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                        <Check className="h-3 w-3" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter>
          <DialogClose
            render={<Button variant="outline" disabled={attaching} />}
          >
            Cancel
          </DialogClose>
          <Button
            onClick={attachSelected}
            disabled={selected.size === 0 || attaching}
          >
            {attaching ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : null}
            Attach{selected.size > 0 ? ` (${selected.size})` : ""}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
