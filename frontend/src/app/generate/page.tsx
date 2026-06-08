"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Sparkles,
  BookOpen,
  Loader2,
  Save,
  PenLine,
  RotateCcw,
  Star,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  FORMAT_LABELS,
  TONE_LABELS,
} from "@/lib/constants";
import type { PostFormat, Tone, PostVariation } from "@/lib/constants";
import {
  generatePostSchema,
  type GeneratePostFormValues,
} from "@/lib/validators/generate.schema";
import { aiApi } from "@/lib/api/ai";
import { postsApi } from "@/lib/api/posts";
import { toast } from "sonner";

export default function GeneratePage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [variations, setVariations] = useState<PostVariation[]>([]);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());

  const form = useForm<GeneratePostFormValues>({
    resolver: zodResolver(generatePostSchema),
    mode: "onChange",
    defaultValues: {
      input: "",
      format: "THOUGHT_LEADERSHIP",
      tone: "FOUNDER",
      variationCount: 3,
      useKnowledgeBase: true,
    },
  });

  const input = useWatch({ control: form.control, name: "input" }) ?? "";
  const format =
    useWatch({ control: form.control, name: "format" }) ?? "THOUGHT_LEADERSHIP";
  const tone = useWatch({ control: form.control, name: "tone" }) ?? "FOUNDER";
  const variationCount = useWatch({
    control: form.control,
    name: "variationCount",
  }) ?? 3;
  const useKnowledgeBase = useWatch({
    control: form.control,
    name: "useKnowledgeBase",
  }) ?? true;

  const handleGenerate = async (values: GeneratePostFormValues) => {
    setIsGenerating(true);
    setError(null);
    try {
      const response = await aiApi.generatePost({
        input: values.input,
        format: values.format,
        tone: values.tone,
        variationCount: values.variationCount,
        useKnowledgeBase: values.useKnowledgeBase,
      });
      setVariations(response.data.variations);
      setHasGenerated(true);
      toast.success(`Generated ${response.data.variations.length} variation(s)`);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === "object" && err !== null && "message" in err
            ? String((err as { message: unknown }).message)
            : "Failed to generate post. Ensure the backend is running and AI provider is configured.";
      setError(message);
      toast.error("Generation failed", { description: message });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveAsDraft = async (variation: PostVariation) => {
    setSavingIds((prev) => new Set(prev).add(variation.id));
    try {
      await postsApi.create({
        title: variation.label || "AI Generated Draft",
        format: format as PostFormat,
        tone: tone as Tone,
        content: variation.content,
      });
      toast.success("Saved as draft!");
    } catch {
      toast.error("Failed to save draft");
    } finally {
      setSavingIds((prev) => {
        const next = new Set(prev);
        next.delete(variation.id);
        return next;
      });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto">
      {/* ─── Header ─── */}
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-primary" />
          Generate LinkedIn Post
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter your idea and let AI create multiple post variations
        </p>
      </div>

      {/* ─── Error Alert ─── */}
      {error && (
        <Card className="border-rose/30 bg-rose/5">
          <CardContent className="flex items-center gap-3 p-4">
            <AlertCircle className="h-5 w-5 text-rose shrink-0" />
            <div>
              <p className="text-sm font-medium text-rose">Generation Error</p>
              <p className="text-xs text-muted-foreground mt-0.5">{error}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ─── Input Section ─── */}
      <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
        <CardContent className="p-6 space-y-6">
          {/* Text Input */}
          <div className="space-y-2">
            <Label htmlFor="generate-input" className="text-sm font-medium">
              Your Idea or Topic
            </Label>
            <Textarea
              id="generate-input"
              placeholder="Paste your idea, topic, notes, or reference text..."
              {...form.register("input")}
              className="min-h-[120px] resize-none text-sm bg-background/50 border-border/60 focus:border-primary/50 transition-colors"
            />
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-muted-foreground">
                {input.length} characters · Be specific for better results
              </p>
              {form.formState.errors.input && (
                <p className="text-[11px] font-medium text-rose">
                  {form.formState.errors.input.message}
                </p>
              )}
            </div>
          </div>

          <Separator />

          {/* Controls Row */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Format */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Format
              </Label>
              <Select
                value={format}
                onValueChange={(value) =>
                  form.setValue("format", value as PostFormat, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="h-9 text-sm bg-background/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(FORMAT_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Tone */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Tone
              </Label>
              <Select
                value={tone}
                onValueChange={(value) =>
                  form.setValue("tone", value as Tone, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
              >
                <SelectTrigger className="h-9 text-sm bg-background/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(TONE_LABELS).map(([value, label]) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Variation Count */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Variations
              </Label>
              <div className="flex items-center gap-2 h-9">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() =>
                    form.setValue("variationCount", Math.max(1, variationCount - 1), {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  disabled={variationCount <= 1}
                >
                  −
                </Button>
                <span className="w-8 text-center text-sm font-semibold">{variationCount}</span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-9 w-9 shrink-0"
                  onClick={() =>
                    form.setValue("variationCount", Math.min(5, variationCount + 1), {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  disabled={variationCount >= 5}
                >
                  +
                </Button>
              </div>
            </div>

            {/* Knowledge Base Toggle */}
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
                Knowledge Base
              </Label>
              <div className="flex items-center gap-3 h-9">
                <Switch
                  checked={useKnowledgeBase}
                  onCheckedChange={(checked) =>
                    form.setValue("useKnowledgeBase", checked, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  id="kb-toggle"
                />
                <Label htmlFor="kb-toggle" className="text-sm cursor-pointer flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-muted-foreground" />
                  {useKnowledgeBase ? "Enabled" : "Disabled"}
                </Label>
              </div>
            </div>
          </div>

          <Separator />

          {/* Generate Button */}
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Powered by AI · Results depend on backend configuration
            </p>
            <Button
              onClick={form.handleSubmit(handleGenerate)}
              disabled={!input.trim() || isGenerating}
              className="gradient-primary text-white border-0 shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all px-6"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ─── Variations Section ─── */}
      {(isGenerating || hasGenerated) && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">
              Generated Variations
            </h2>
            {hasGenerated && !isGenerating && (
              <Button
                variant="ghost"
                size="sm"
                onClick={form.handleSubmit(handleGenerate)}
                className="text-xs text-muted-foreground"
              >
                <RotateCcw className="mr-1.5 h-3 w-3" />
                Generate More
              </Button>
            )}
          </div>

          {isGenerating && (
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="flex items-center gap-3 p-4">
                <Sparkles className="h-4 w-4 animate-pulse text-primary" />
                <p className="text-sm text-foreground">
                  Drafting angles, checking voice fit, and scoring variations...
                </p>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {isGenerating
              ? Array.from({ length: variationCount }).map((_, i) => (
                  <Card key={i} className="border-border/50 bg-card/80">
                    <CardContent className="p-5 space-y-4">
                      <Skeleton className="h-4 w-24" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-4/5" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-3/4" />
                      <div className="flex gap-2 pt-2">
                        <Skeleton className="h-8 w-16" />
                        <Skeleton className="h-8 w-24" />
                      </div>
                    </CardContent>
                  </Card>
                ))
              : variations.map((variation, index) => {
                  const score =
                    typeof variation.metadata?.score === "number"
                      ? variation.metadata.score
                      : null;
                  const isSaving = savingIds.has(variation.id);

                  return (
                    <Card
                      key={variation.id}
                      className="group border-border/50 bg-card/80 backdrop-blur-sm transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20"
                    >
                      <CardHeader className="pb-3 px-5 pt-5">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-sm font-semibold flex items-center gap-2">
                            <span className="flex h-5 w-5 items-center justify-center rounded-md bg-primary/10 text-primary text-[10px] font-bold">
                              {index + 1}
                            </span>
                            {variation.label || `Variation ${index + 1}`}
                          </CardTitle>
                          {score !== null && (
                            <Badge
                              variant="outline"
                              className="text-[10px] font-semibold border-emerald/30 text-emerald bg-emerald/10"
                            >
                              <Star className="mr-1 h-2.5 w-2.5" />
                              {score}%
                            </Badge>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="px-5 pb-5 space-y-4">
                        <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line line-clamp-10 font-light">
                          {variation.content}
                        </div>
                        <Separator />
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/editor?content=${encodeURIComponent(variation.content)}`}
                            className={buttonVariants({
                              variant: "outline",
                              size: "sm",
                              className: "h-8 flex-1 text-xs",
                            })}
                          >
                            <PenLine className="mr-1.5 h-3 w-3" />
                            Edit
                          </Link>
                          <Button
                            size="sm"
                            className="h-8 text-xs flex-1 gradient-primary text-white border-0"
                            onClick={() => handleSaveAsDraft(variation)}
                            disabled={isSaving}
                          >
                            {isSaving ? (
                              <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                            ) : (
                              <Save className="mr-1.5 h-3 w-3" />
                            )}
                            {isSaving ? "Saving..." : "Save as Draft"}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
          </div>
        </div>
      )}

      {/* ─── Empty State ─── */}
      {!hasGenerated && !isGenerating && (
        <Card className="border-dashed border-border/50 bg-card/40">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 mb-4">
              <Sparkles className="h-7 w-7 text-primary" />
            </div>
            <h3 className="text-base font-semibold text-foreground mb-1">
              Ready to create
            </h3>
            <p className="text-sm text-muted-foreground max-w-md">
              Enter your idea above and click Generate to create AI-powered LinkedIn post variations
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
