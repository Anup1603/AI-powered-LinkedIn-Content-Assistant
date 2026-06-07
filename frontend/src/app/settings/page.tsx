"use client";

import { useState } from "react";
import {
  BrainCircuit,
  CalendarClock,
  CheckCircle2,
  DollarSign,
  Key,
  Palette,
  Save,
  Settings,
  Shield,
  Upload,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LinkedInMark } from "@/components/shared/linkedin-mark";

const usage = {
  generations: { used: 245, limit: 500 },
  cost: { used: 7.82, limit: 25 },
};

export default function SettingsPage() {
  const [isSaving, setIsSaving] = useState(false);
  const [brandColor, setBrandColor] = useState("#6366f1");

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => setIsSaving(false), 1200);
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Settings className="h-6 w-6 text-primary" />
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage LinkedIn publishing, AI configuration, and brand controls
          </p>
        </div>
        <Button
          onClick={handleSave}
          disabled={isSaving}
          className="gradient-primary border-0 text-white"
        >
          <Save className="mr-2 h-4 w-4" />
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      <Tabs defaultValue="linkedin" className="w-full">
        <TabsList className="grid h-auto w-full grid-cols-2 gap-1 bg-card p-1 sm:grid-cols-4">
          <TabsTrigger value="linkedin" className="gap-2 text-xs sm:text-sm">
            <Shield className="h-4 w-4" />
            LinkedIn
          </TabsTrigger>
          <TabsTrigger value="ai" className="gap-2 text-xs sm:text-sm">
            <BrainCircuit className="h-4 w-4" />
            AI Provider
          </TabsTrigger>
          <TabsTrigger value="brand" className="gap-2 text-xs sm:text-sm">
            <Palette className="h-4 w-4" />
            Brand Kit
          </TabsTrigger>
          <TabsTrigger value="publishing" className="gap-2 text-xs sm:text-sm">
            <CalendarClock className="h-4 w-4" />
            Publishing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="linkedin" className="mt-6 space-y-6">
          <Card className="border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="text-lg">LinkedIn Connection</CardTitle>
              <CardDescription>
                OAuth connection used for scheduling and manual publishing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between rounded-xl border border-emerald/20 bg-emerald/5 p-4">
                <div className="flex items-center gap-4">
                  <LinkedInMark className="h-10 w-10 text-base" />
                  <div>
                    <p className="text-sm font-medium">Connected as Anup S.</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-emerald">
                      <CheckCircle2 className="h-3 w-3" />
                      Token healthy, expires in 23 days
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="text-rose hover:text-rose">
                  Disconnect
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Require confirmation before publish</Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    The app can schedule drafts, but final publishing stays user-controlled.
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai" className="mt-6 space-y-6">
          <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
            <Card className="border-border/50 bg-card/80">
              <CardHeader>
                <CardTitle className="text-lg">Provider Configuration</CardTitle>
                <CardDescription>
                  Select the model provider and optional personal API key.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Provider</Label>
                  <Select defaultValue="openai">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="openai">OpenAI</SelectItem>
                      <SelectItem value="anthropic">Anthropic</SelectItem>
                      <SelectItem value="gemini">Gemini</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Default Model</Label>
                  <Select defaultValue="gpt-4.1-mini">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gpt-4.1-mini">GPT-4.1 mini</SelectItem>
                      <SelectItem value="gpt-4.1">GPT-4.1</SelectItem>
                      <SelectItem value="o4-mini">o4-mini</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <div className="flex gap-2">
                    <Input type="password" placeholder="Use system key" />
                    <Button variant="outline">
                      <Key className="mr-2 h-4 w-4" />
                      Save Key
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/50 bg-card/80">
              <CardHeader>
                <CardTitle className="text-lg">Usage & Cost</CardTitle>
                <CardDescription>Current month usage controls.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>AI generations</span>
                    <span className="font-medium">
                      {usage.generations.used} / {usage.generations.limit}
                    </span>
                  </div>
                  <Progress
                    value={(usage.generations.used / usage.generations.limit) * 100}
                    className="h-2"
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Estimated cost</span>
                    <span className="font-medium">
                      ${usage.cost.used.toFixed(2)} / ${usage.cost.limit}
                    </span>
                  </div>
                  <Progress value={(usage.cost.used / usage.cost.limit) * 100} className="h-2" />
                </div>
                <Separator />
                <div className="flex items-center gap-3 rounded-lg bg-background/50 p-3">
                  <DollarSign className="h-4 w-4 text-emerald" />
                  <p className="text-xs text-muted-foreground">
                    Cost guardrails pause generation at the monthly limit.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="brand" className="mt-6 space-y-6">
          <Card className="border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="text-lg">Brand Kit</CardTitle>
              <CardDescription>
                Shared colors and assets used by generated visuals.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Primary Brand Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandColor}
                    onChange={(event) => setBrandColor(event.target.value)}
                    className="h-9 w-9 rounded-md border border-border/50 bg-transparent"
                  />
                  <Input value={brandColor} onChange={(event) => setBrandColor(event.target.value)} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Logo</Label>
                <Button variant="outline" className="w-full justify-start">
                  <Upload className="mr-2 h-4 w-4" />
                  Upload Logo
                </Button>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label>Visual Footer Text</Label>
                <Input defaultValue="LinkedIn AI Studio" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="publishing" className="mt-6 space-y-6">
          <Card className="border-border/50 bg-card/80">
            <CardHeader>
              <CardTitle className="text-lg">Publishing Defaults</CardTitle>
              <CardDescription>
                Defaults for scheduling windows, reminders, and approval.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Preferred publishing time</Label>
                  <Input type="time" defaultValue="09:30" />
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select defaultValue="asia/kolkata">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="asia/kolkata">India Standard Time</SelectItem>
                      <SelectItem value="america/new_york">Eastern Time</SelectItem>
                      <SelectItem value="europe/london">London</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <Label>Send reminder before scheduled post</Label>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Reminder appears 30 minutes before the planned publish time.
                  </p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
