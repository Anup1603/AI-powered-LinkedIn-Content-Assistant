"use client";

import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { GenerateForm } from "@/components/posts/generate-form";

interface CreatePostModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when a draft is saved so the hub can refresh its list. */
  onDraftSaved?: () => void;
}

export function CreatePostModal({
  open,
  onOpenChange,
  onDraftSaved,
}: CreatePostModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-0 left-0 h-[100dvh] w-screen max-w-none translate-x-0 translate-y-0 grid-rows-[auto_1fr] gap-0 rounded-none bg-background p-0 sm:max-w-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-primary">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <DialogTitle className="text-[15px] font-semibold">
                Create LinkedIn Post
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Generate with AI — or type your own idea. Topics are optional.
              </DialogDescription>
            </div>
          </div>
          <DialogClose render={<Button variant="ghost" size="icon-sm" />}>
            <X />
            <span className="sr-only">Close</span>
          </DialogClose>
        </div>

        {/* Body — only mount the form while open so each open starts fresh. */}
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="mx-auto max-w-6xl">
            {open && (
              <GenerateForm
                onDraftSaved={onDraftSaved}
                onClose={() => onOpenChange(false)}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
