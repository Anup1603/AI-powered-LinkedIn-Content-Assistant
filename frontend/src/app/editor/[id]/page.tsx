"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { EditorWorkspace } from "@/components/editor/editor-workspace";

export default function ExistingPostEditorPage() {
  const params = useParams<{ id: string }>();

  return (
    <Suspense
      fallback={
        <div className="p-6 lg:p-8 text-sm text-muted-foreground">
          Loading editor...
        </div>
      }
    >
      <EditorWorkspace postId={params.id} />
    </Suspense>
  );
}
