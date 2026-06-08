"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { toPng } from "html-to-image";
import {
  Palette,
  Download,
  AlignCenter,
  AlignLeft,
  Quote,
  Flag,
  Megaphone,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toggle } from "@/components/ui/toggle";
import { LinkedInMark } from "@/components/shared/linkedin-mark";
import { ComingSoon } from "@/components/shared/coming-soon";

const TEMPLATES = [
  { id: "quote", label: "Quote Card", icon: Quote, active: true },
  { id: "banner", label: "Banner", icon: Flag, active: false },
  { id: "announcement", label: "Announcement", icon: Megaphone, active: false },
];

export default function VisualStudioPage() {
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState("quote");
  const [quoteText, setQuoteText] = useState("The best time to build is when no one is watching.");
  const [authorName, setAuthorName] = useState("Anup S.");
  const [brandColor, setBrandColor] = useState("#6366f1");
  const [fontSize, setFontSize] = useState([24]);
  const [alignment, setAlignment] = useState<"center" | "left">("center");
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    if (!previewRef.current) return;

    setIsExporting(true);
    try {
      const dataUrl = await toPng(previewRef.current, {
        cacheBust: true,
        pixelRatio: 2,
      });
      const link = document.createElement("a");
      link.download = "linkedin-ai-studio-visual.png";
      link.href = dataUrl;
      link.click();
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* ─── Header ─── */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
            <Palette className="h-6 w-6 text-primary" />
            Visual Studio
          </h1>
          <p className="text-sm text-muted-foreground">
            Create branded visuals for your LinkedIn posts
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/editor"
            className={buttonVariants({ variant: "outline" })}
          >
            Apply to Post
          </Link>
          <Button
            className="gradient-primary text-white border-0"
            onClick={handleExport}
            disabled={isExporting}
          >
            <Download className="mr-2 h-4 w-4" />
            {isExporting ? "Exporting..." : "Export PNG"}
          </Button>
        </div>
      </div>

      {/* ─── Template Selector ─── */}
      <div className="grid grid-cols-3 gap-3">
        {TEMPLATES.map((template) => (
          <button
            key={template.id}
            onClick={() => template.active && setSelectedTemplate(template.id)}
            className={`flex items-center gap-3 p-4 rounded-xl border transition-all relative ${
              selectedTemplate === template.id
                ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
                : template.active
                  ? "border-border/50 bg-card/80 hover:border-border"
                  : "border-border/30 bg-card/40 opacity-60 cursor-not-allowed"
            }`}
          >
            <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${
              selectedTemplate === template.id ? "gradient-primary" : "bg-muted"
            }`}>
              <template.icon className={`h-5 w-5 ${
                selectedTemplate === template.id ? "text-white" : "text-muted-foreground"
              }`} />
            </div>
            <div className="flex flex-col items-start">
              <span className={`text-sm font-medium ${
                selectedTemplate === template.id ? "text-primary" : "text-foreground"
              }`}>
                {template.label}
              </span>
              {!template.active && (
                <Badge variant="outline" className="text-[8px] px-1.5 py-0 h-4 mt-0.5 text-amber border-amber/30 bg-amber/10">
                  Coming Soon
                </Badge>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* ─── Editor Area ─── */}
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Preview */}
        <Card className="border-border/50 bg-card/80 backdrop-blur-sm overflow-hidden">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Live Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex items-center justify-center min-h-[400px]">
              {/* Quote Card Preview */}
              <div
                ref={previewRef}
                className="w-full max-w-[480px] aspect-square rounded-2xl p-10 flex flex-col justify-between relative overflow-hidden"
                style={{
                  background: `linear-gradient(135deg, ${brandColor}20, ${brandColor}05)`,
                  border: `1px solid ${brandColor}30`,
                }}
              >
                {/* Quote icon */}
                <div className="relative">
                  <Quote
                    className="h-10 w-10 opacity-30"
                    style={{ color: brandColor }}
                  />
                </div>

                {/* Quote text */}
                <div className={`relative flex-1 flex items-center ${alignment === "center" ? "text-center" : "text-left"}`}>
                  <p
                    className="font-semibold leading-tight text-foreground"
                    style={{ fontSize: `${fontSize[0]}px` }}
                  >
                    &ldquo;{quoteText}&rdquo;
                  </p>
                </div>

                {/* Author */}
                <div className={`relative flex items-center gap-3 ${alignment === "center" ? "justify-center" : ""}`}>
                  <div className="h-px flex-1 max-w-[40px]" style={{ background: brandColor, opacity: 0.3 }} />
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{authorName}</span>
                    <LinkedInMark className="h-4 w-4 text-[8px]" />
                  </div>
                  <div className="h-px flex-1 max-w-[40px]" style={{ background: brandColor, opacity: 0.3 }} />
                </div>

                {/* Brand accent */}
                <div
                  className="absolute bottom-0 left-0 right-0 h-1"
                  style={{ background: `linear-gradient(90deg, ${brandColor}, transparent)` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Controls */}
        <div className="space-y-4">
          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs">Quote Text</Label>
                <Input
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Author Name</Label>
                <Input
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">Style</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs">Brand Color</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="h-8 w-8 rounded-md cursor-pointer border border-border/50"
                  />
                  <Input
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value)}
                    className="text-xs font-mono flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Font Size ({fontSize[0]}px)</Label>
                <Slider
                  value={fontSize}
                  onValueChange={(value) =>
                    setFontSize(Array.isArray(value) ? [...value] : [value])
                  }
                  min={16}
                  max={40}
                  step={1}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Font</Label>
                <Select defaultValue="inter">
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inter">Inter</SelectItem>
                    <SelectItem value="playfair">Playfair Display</SelectItem>
                    <SelectItem value="roboto">Roboto</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-xs">Alignment</Label>
                <div className="flex gap-1">
                  <Toggle
                    pressed={alignment === "center"}
                    onPressedChange={() => setAlignment("center")}
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <AlignCenter className="h-4 w-4" />
                  </Toggle>
                  <Toggle
                    pressed={alignment === "left"}
                    onPressedChange={() => setAlignment("left")}
                    size="sm"
                    className="h-8 w-8 p-0"
                  >
                    <AlignLeft className="h-4 w-4" />
                  </Toggle>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
