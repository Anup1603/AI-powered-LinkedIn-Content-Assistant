"use client";

import { Suspense } from "react";
import { PostsHub } from "@/components/posts/posts-hub";

export default function PostsPage() {
  return (
    <Suspense
      fallback={
        <div className="p-6 text-sm text-muted-foreground lg:p-8">
          Loading posts...
        </div>
      }
    >
      <PostsHub />
    </Suspense>
  );
}
