"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Palette,
  PencilRuler,
  Library,
  Trash2,
  Pencil,
  Loader2,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { assetApi, type Asset } from "@/lib/api/assets";
import { useConfirm } from "@/components/shared/confirm-dialog";
import { cn } from "@/lib/utils";
import { PageHeader, PageBody } from "@/components/layout/page-header";
import { VisualDesigner } from "@/components/visual-studio/visual-designer";
import { AssetThumbnail } from "@/components/visual-studio/asset-thumbnail";

export default function VisualStudioPage() {
  const router = useRouter();
  const [view, setView] = useState<"design" | "library">("design");
  const [library, setLibrary] = useState<Asset[]>([]);
  const { confirm, dialog: confirmDialog } = useConfirm();

  const [renameAsset, setRenameAsset] = useState<Asset | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [renaming, setRenaming] = useState(false);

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

  function editAsset(asset: Asset) {
    router.push(`/visual-studio/${asset.id}`);
  }

  function applyAssetToPost(asset: Asset) {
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

  function openRename(asset: Asset) {
    setRenameAsset(asset);
    setRenameValue(asset.name);
  }

  async function submitRename() {
    if (!renameAsset) return;
    const name = renameValue.trim();
    if (!name || name === renameAsset.name) {
      setRenameAsset(null);
      return;
    }
    setRenaming(true);
    try {
      const { data } = await assetApi.update(renameAsset.id, { name });
      setLibrary((prev) => prev.map((a) => (a.id === data.id ? data : a)));
      toast.success("Renamed.");
      setRenameAsset(null);
    } catch {
      toast.error("Couldn't rename.");
    } finally {
      setRenaming(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        icon={Palette}
        title="Visual Studio"
        subtitle="Branded visuals & carousels — exports keep their look in any theme."
        actions={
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
        }
      />

      <PageBody className="space-y-6">
        {view === "library" ? (
          <LibraryGrid
            assets={library}
            onEdit={editAsset}
            onApply={applyAssetToPost}
            onDelete={deleteAsset}
            onRename={openRename}
          />
        ) : (
          <VisualDesigner onSaved={loadLibrary} />
        )}
      </PageBody>

      {/* Rename dialog */}
      <Dialog open={!!renameAsset} onOpenChange={(o) => !o && setRenameAsset(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename asset</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-1">
            <Label htmlFor="rename">Name</Label>
            <Input
              id="rename"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submitRename()}
              autoFocus
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setRenameAsset(null)} disabled={renaming}>
              Cancel
            </Button>
            <Button
              className="gradient-primary border-0 text-white"
              onClick={submitRename}
              disabled={renaming}
            >
              {renaming && <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {confirmDialog}
    </div>
  );
}

function LibraryGrid({
  assets,
  onEdit,
  onApply,
  onDelete,
  onRename,
}: {
  assets: Asset[];
  onEdit: (a: Asset) => void;
  onApply: (a: Asset) => void;
  onDelete: (a: Asset) => void;
  onRename: (a: Asset) => void;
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
          <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-muted/40">
            {asset.postId && (
              <span className="absolute left-2 top-2 z-10 rounded-full bg-primary/90 px-2 py-0.5 text-[9px] font-semibold text-white">
                In use
              </span>
            )}
            <AssetThumbnail asset={asset} />
          </div>
          <CardContent className="space-y-2 p-3">
            <div className="flex items-center gap-1">
              <p className="min-w-0 flex-1 truncate text-xs font-medium" title={asset.name}>
                {asset.name}
              </p>
              <button
                onClick={() => onRename(asset)}
                className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:text-foreground group-hover:opacity-100"
                title="Rename"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                className="h-7 flex-1 text-[11px]"
                onClick={() => onEdit(asset)}
              >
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
