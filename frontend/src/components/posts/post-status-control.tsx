"use client";

import { useState } from "react";
import {
  ChevronDown,
  CheckCircle2,
  CalendarClock,
  RotateCcw,
  Archive,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { STATUS_CONFIG } from "@/lib/constants";
import type { Post, PostStatus } from "@/lib/constants";
import { postsApi } from "@/lib/api/posts";
import { cn } from "@/lib/utils";

type DialogKind = "publish" | "schedule" | null;

interface PostStatusControlProps {
  postId: string;
  status: PostStatus;
  scheduledFor?: string | null;
  align?: "start" | "end";
  onChanged?: (post: Post) => void;
}

function toLocalInputValue(iso?: string | null) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  // Format as YYYY-MM-DDTHH:mm in local time for <input type="datetime-local">.
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 16);
}

export function PostStatusControl({
  postId,
  status,
  scheduledFor,
  align = "end",
  onChanged,
}: PostStatusControlProps) {
  const [busy, setBusy] = useState(false);
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [publishAt, setPublishAt] = useState("");
  const [publishUrl, setPublishUrl] = useState("");
  const [scheduleAt, setScheduleAt] = useState(toLocalInputValue(scheduledFor));

  const config = STATUS_CONFIG[status];

  async function run(action: () => Promise<{ data: Post }>, success: string) {
    setBusy(true);
    try {
      const { data } = await action();
      onChanged?.(data);
      toast.success(success);
      setDialog(null);
      return true;
    } catch {
      toast.error("Couldn't update status. Is the backend running?");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function handleBackToDraft() {
    await run(
      () => postsApi.update(postId, { status: "DRAFT" }),
      "Moved back to Draft.",
    );
  }

  async function handleArchive() {
    await run(() => postsApi.archive(postId), "Post archived.");
  }

  async function handlePublish() {
    const url = publishUrl.trim();
    if (url && !/^https?:\/\/.+/i.test(url)) {
      toast.error("Enter a valid URL (starting with http:// or https://).");
      return;
    }
    await run(
      () =>
        postsApi.markManualPublished(postId, {
          publishedAt: publishAt ? new Date(publishAt).toISOString() : undefined,
          manualPostUrl: url || undefined,
        }),
      "Marked as published.",
    );
  }

  async function handleSchedule() {
    if (!scheduleAt) {
      toast.error("Pick a date and time first.");
      return;
    }
    await run(
      () => postsApi.schedule(postId, new Date(scheduleAt).toISOString()),
      "Post scheduled.",
    );
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="outline"
              size="sm"
              disabled={busy}
              className={cn("h-7 gap-1.5 border-0 font-medium", config.color)}
            />
          }
        >
          {busy ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : (
            <span className={cn("h-1.5 w-1.5 rounded-full", config.dotColor)} />
          )}
          {config.label}
          <ChevronDown className="h-3 w-3 opacity-70" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="min-w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Change status</DropdownMenuLabel>
            {status !== "PUBLISHED" && (
              <DropdownMenuItem
                onClick={() => {
                  setPublishAt(toLocalInputValue(new Date().toISOString()));
                  setPublishUrl("");
                  setDialog("publish");
                }}
              >
                <CheckCircle2 className="text-emerald" />
                Mark Published…
              </DropdownMenuItem>
            )}
            <DropdownMenuItem
              onClick={() => {
                setScheduleAt(toLocalInputValue(scheduledFor));
                setDialog("schedule");
              }}
            >
              <CalendarClock className="text-indigo" />
              {status === "SCHEDULED" ? "Reschedule…" : "Schedule…"}
            </DropdownMenuItem>
            {status !== "DRAFT" && (
              <DropdownMenuItem onClick={handleBackToDraft}>
                <RotateCcw />
                Move back to Draft
              </DropdownMenuItem>
            )}
          </DropdownMenuGroup>
          {status !== "ARCHIVED" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onClick={handleArchive}>
                <Archive />
                Archive
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Mark Published dialog */}
      <Dialog
        open={dialog === "publish"}
        onOpenChange={(open) => setDialog(open ? "publish" : null)}
      >
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>Mark as published</DialogTitle>
            <DialogDescription>
              Record that you posted this on LinkedIn. Both fields are optional.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-1">
            <div className="space-y-2">
              <Label htmlFor="publish-at">Published date &amp; time</Label>
              <Input
                id="publish-at"
                type="datetime-local"
                value={publishAt}
                onChange={(event) => setPublishAt(event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="publish-url">LinkedIn post URL (optional)</Label>
              <Input
                id="publish-url"
                type="url"
                placeholder="https://www.linkedin.com/feed/update/…"
                value={publishUrl}
                onChange={(event) => setPublishUrl(event.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" size="sm" />}>
              Cancel
            </DialogClose>
            <Button
              size="sm"
              className="gradient-primary border-0 text-white"
              onClick={handlePublish}
              disabled={busy}
            >
              {busy && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
              Mark Published
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Schedule dialog */}
      <Dialog
        open={dialog === "schedule"}
        onOpenChange={(open) => setDialog(open ? "schedule" : null)}
      >
        <DialogContent className="sm:max-w-[440px]">
          <DialogHeader>
            <DialogTitle>
              {status === "SCHEDULED" ? "Reschedule post" : "Schedule post"}
            </DialogTitle>
            <DialogDescription>
              Choose a date and time. Once that time passes, the post is marked
              Published automatically.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-1">
            <Label htmlFor="schedule-at">Date and time</Label>
            <Input
              id="schedule-at"
              type="datetime-local"
              value={scheduleAt}
              onChange={(event) => setScheduleAt(event.target.value)}
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" size="sm" />}>
              Cancel
            </DialogClose>
            <Button
              size="sm"
              className="gradient-primary border-0 text-white"
              onClick={handleSchedule}
              disabled={busy}
            >
              {busy && <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />}
              {status === "SCHEDULED" ? "Reschedule" : "Schedule"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
