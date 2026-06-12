"use client";

import { Suspense } from "react";
import { EditorWorkspace } from "@/components/editor/editor-workspace";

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
