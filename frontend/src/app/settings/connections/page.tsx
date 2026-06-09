"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LinkedInMark } from "@/components/shared/linkedin-mark";
import { linkedinApi, type LinkedInAccount } from "@/lib/api/linkedin";

export default function ConnectionsSettingsPage() {
  const [linkedin, setLinkedin] = useState<LinkedInAccount | null>(null);

  useEffect(() => {
    let active = true;
    linkedinApi
      .getConnection()
      .then(({ data }) => active && setLinkedin(data))
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">LinkedIn</CardTitle>
          <CardDescription>
            How drafts reach LinkedIn. Direct API publishing arrives in a later
            phase — today you copy the post and publish it yourself.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-start justify-between gap-4 rounded-xl border border-amber/20 bg-amber/5 p-4">
            <div className="flex items-center gap-4">
              <LinkedInMark className="h-10 w-10 text-base" />
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">Manual publishing mode</p>
                  <Badge
                    variant="outline"
                    className="border-amber/30 bg-amber/10 text-[10px] text-amber"
                  >
                    Phase 1
                  </Badge>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {linkedin?.message ??
                    "Copy your finished post, publish it on LinkedIn, then mark it as published in the editor."}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" disabled>
              Connect
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
