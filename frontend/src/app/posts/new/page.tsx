"use client";

import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import { PageHeader, PageBody } from "@/components/layout/page-header";
import { GenerateForm } from "@/components/posts/generate-form";

export default function NewPostPage() {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader
        icon={Sparkles}
        title="Create Post"
        subtitle="Generate with AI — or type your own idea. Topics are optional."
        breadcrumb={[{ label: "Posts", href: "/posts" }, { label: "New" }]}
      />
      <PageBody>
        {/* After "Save as draft" land back on the list; "Edit" routes to the
            editor on its own, so onClose is intentionally left unset. */}
        <GenerateForm onDraftSaved={() => router.push("/posts")} />
      </PageBody>
    </div>
  );
}
