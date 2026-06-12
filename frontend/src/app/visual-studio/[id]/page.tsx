"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Palette } from "lucide-react";
import { assetApi, type Asset } from "@/lib/api/assets";
import { PageHeader, PageBody } from "@/components/layout/page-header";
import { VisualDesigner } from "@/components/visual-studio/visual-designer";
import { Skeleton } from "@/components/ui/skeleton";

export default function EditAssetPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    assetApi
      .get(id)
      .then(({ data }) => {
        if (!active) return;
        setAsset(data);
        setError(false);
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        icon={Palette}
        title="Edit visual"
        subtitle="Update your saved design, then replace it or save a copy."
        breadcrumb={[
          { label: "Visual Studio", href: "/visual-studio" },
          { label: asset?.name ?? "Loading…" },
        ]}
      />

      <PageBody>
        {loading ? (
          <Skeleton className="h-140 rounded-xl" />
        ) : error || !asset ? (
          <p className="text-sm text-muted-foreground">
            Couldn&apos;t load this asset. It may have been deleted.
          </p>
        ) : (
          // key forces a fresh designer state once the asset has loaded
          <VisualDesigner key={asset.id} initialAsset={asset} />
        )}
      </PageBody>
    </div>
  );
}
