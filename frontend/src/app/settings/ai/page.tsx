"use client";

import { useEffect, useMemo, useState } from "react";
import { DollarSign, Info } from "lucide-react";
import { toast } from "sonner";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { EditActions } from "@/components/settings/edit-actions";
import { aiSettingsApi, type CatalogEntry } from "@/lib/api/ai-settings";
import { analyticsApi } from "@/lib/api/analytics";

const AI_GENERATION_BUDGET = 500;
const CUSTOM = "__custom__";
const NONE = "none";

interface Snapshot {
  activeProvider: string;
  activeModel: string;
  customModel: boolean;
  fallbackProvider: string;
  fallbackModel: string;
}

export default function AiSettingsPage() {
  const [catalog, setCatalog] = useState<CatalogEntry[]>([]);
  const [activeProvider, setActiveProvider] = useState("gemini");
  const [activeModel, setActiveModel] = useState("gemini-2.5-flash");
  const [customModel, setCustomModel] = useState(false);
  const [fallbackProvider, setFallbackProvider] = useState<string>(NONE);
  const [fallbackModel, setFallbackModel] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [aiCallCount, setAiCallCount] = useState<number | null>(null);
  // Snapshot of the values when editing started — kept in state so the dirty
  // check below can read it during render without touching a ref.
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);

  useEffect(() => {
    let active = true;
    aiSettingsApi
      .get()
      .then(({ data }) => {
        if (!active) return;
        setCatalog(data.catalog);
        const s = data.settings;
        setActiveProvider(s.activeProvider);
        setActiveModel(s.activeModel);
        const def = data.catalog.find((c) => c.id === s.activeProvider);
        setCustomModel(!def?.models.some((m) => m.id === s.activeModel));
        setFallbackProvider(s.fallbackProvider ?? NONE);
        setFallbackModel(s.fallbackModel ?? "");
      })
      .catch(() => toast.error("Couldn't load AI settings."))
      .finally(() => active && setIsLoading(false));
    analyticsApi
      .summary()
      .then(({ data }) => {
        if (!active) return;
        const usage = (data as { aiUsage?: unknown[] })?.aiUsage;
        if (Array.isArray(usage)) setAiCallCount(usage.length);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const activeDef = useMemo(
    () => catalog.find((c) => c.id === activeProvider),
    [catalog, activeProvider],
  );
  const fallbackDef = useMemo(
    () => catalog.find((c) => c.id === fallbackProvider),
    [catalog, fallbackProvider],
  );

  const startEdit = () => {
    setSnapshot({
      activeProvider,
      activeModel,
      customModel,
      fallbackProvider,
      fallbackModel,
    });
    setIsEditing(true);
  };

  const cancelEdit = () => {
    const s = snapshot;
    if (s) {
      setActiveProvider(s.activeProvider);
      setActiveModel(s.activeModel);
      setCustomModel(s.customModel);
      setFallbackProvider(s.fallbackProvider);
      setFallbackModel(s.fallbackModel);
    }
    setIsEditing(false);
  };

  const handleProviderChange = (id: string | null) => {
    if (!id) return;
    setActiveProvider(id);
    const def = catalog.find((c) => c.id === id);
    setActiveModel(def?.defaultModel ?? "");
    setCustomModel(false);
    if (fallbackProvider === id) {
      setFallbackProvider(NONE);
      setFallbackModel("");
    }
  };

  const handleModelChange = (value: string | null) => {
    if (!value) return;
    if (value === CUSTOM) {
      setCustomModel(true);
      setActiveModel("");
    } else {
      setCustomModel(false);
      setActiveModel(value);
    }
  };

  const handleFallbackProviderChange = (id: string | null) => {
    if (!id) return;
    setFallbackProvider(id);
    if (id === NONE) {
      setFallbackModel("");
    } else {
      setFallbackModel(catalog.find((c) => c.id === id)?.defaultModel ?? "");
    }
  };

  const handleSave = async () => {
    if (!activeModel.trim()) {
      toast.error("Please choose or enter a model.");
      return;
    }
    setIsSaving(true);
    try {
      const { data } = await aiSettingsApi.update({
        activeProvider,
        activeModel: activeModel.trim(),
        fallbackProvider,
        fallbackModel: fallbackProvider === NONE ? undefined : fallbackModel,
      });
      setCatalog(data.catalog);
      setIsEditing(false);
      toast.success("AI provider saved.");
    } catch {
      toast.error("Failed to save. Is the backend running?");
    } finally {
      setIsSaving(false);
    }
  };

  const aiUsagePct =
    aiCallCount === null
      ? 0
      : Math.min(100, (aiCallCount / AI_GENERATION_BUDGET) * 100);

  // Enable Save only when the form is valid AND something changed.
  const snap = snapshot;
  const dirty =
    !!snap &&
    (snap.activeProvider !== activeProvider ||
      snap.activeModel !== activeModel ||
      snap.customModel !== customModel ||
      snap.fallbackProvider !== fallbackProvider ||
      snap.fallbackModel !== fallbackModel);
  const canSave = Boolean(activeModel.trim()) && dirty;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Provider configuration</CardTitle>
          <CardDescription>
            Choose which AI provider and model generate your content. API keys
            live in the backend <code className="text-foreground">.env</code>;
            providers without a key can&apos;t be selected.
          </CardDescription>
          {!isLoading && (
            <CardAction>
              <EditActions
                isEditing={isEditing}
                isSaving={isSaving}
                onEdit={startEdit}
                onCancel={cancelEdit}
                onSave={handleSave}
                saveLabel="Save provider"
                canSave={canSave}
              />
            </CardAction>
          )}
        </CardHeader>
        <CardContent className="space-y-5">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          ) : (
            <>
              {/* Active provider */}
              <div className="space-y-2">
                <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Active provider
                </Label>
                <Select
                  value={activeProvider}
                  onValueChange={handleProviderChange}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="h-9 w-full bg-background/50 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {catalog.map((p) => (
                      <SelectItem
                        key={p.id}
                        value={p.id}
                        disabled={!p.configured}
                      >
                        {p.label}
                        {!p.configured ? " — no key" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Model */}
              <div className="space-y-2">
                <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Model
                </Label>
                <Select
                  value={customModel ? CUSTOM : activeModel}
                  onValueChange={handleModelChange}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="h-9 w-full bg-background/50 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(activeDef?.models ?? []).map((m) => (
                      <SelectItem key={m.id} value={m.id}>
                        {m.label}
                      </SelectItem>
                    ))}
                    <SelectItem value={CUSTOM}>Custom…</SelectItem>
                  </SelectContent>
                </Select>
                {customModel && (
                  <Input
                    value={activeModel}
                    onChange={(e) => setActiveModel(e.target.value)}
                    placeholder="Enter a model id (e.g. llama-3.1-8b-instant)"
                    disabled={!isEditing}
                    className="h-9 bg-background/50 text-sm"
                  />
                )}
              </div>

              <Separator />

              {/* Fallback */}
              <div className="space-y-2">
                <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Fallback provider (optional)
                </Label>
                <p className="text-xs text-muted-foreground">
                  Used automatically if the active provider fails (e.g. hits its
                  free quota).
                </p>
                <Select
                  value={fallbackProvider}
                  onValueChange={handleFallbackProviderChange}
                  disabled={!isEditing}
                >
                  <SelectTrigger className="h-9 w-full bg-background/50 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>None</SelectItem>
                    {catalog
                      .filter((p) => p.id !== activeProvider)
                      .map((p) => (
                        <SelectItem
                          key={p.id}
                          value={p.id}
                          disabled={!p.configured}
                        >
                          {p.label}
                          {!p.configured ? " — no key" : ""}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              {fallbackProvider !== NONE && (
                <div className="space-y-2">
                  <Label className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    Fallback model
                  </Label>
                  <Select
                    value={fallbackModel}
                    onValueChange={(v) => setFallbackModel(v ?? "")}
                    disabled={!isEditing}
                  >
                    <SelectTrigger className="h-9 w-full bg-background/50 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(fallbackDef?.models ?? []).map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="flex items-start gap-3 rounded-lg border border-primary/10 bg-primary/5 p-3">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <p className="text-xs text-muted-foreground">
                  To enable a greyed-out provider, add its key to{" "}
                  <code className="text-foreground">backend/.env</code> (e.g.{" "}
                  <code className="text-foreground">GROQ_API_KEY</code>) and
                  restart the backend.
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="border-border/50 bg-card/80">
        <CardHeader>
          <CardTitle className="text-lg">Usage</CardTitle>
          <CardDescription>AI calls recorded this workspace.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>AI generations</span>
              <span className="font-medium">
                {aiCallCount === null ? "—" : aiCallCount} /{" "}
                {AI_GENERATION_BUDGET}
              </span>
            </div>
            <Progress value={aiUsagePct} className="h-2" />
          </div>
          <Separator />
          <div className="flex items-center gap-3 rounded-lg bg-background/50 p-3">
            <DollarSign className="h-4 w-4 text-emerald" />
            <p className="text-xs text-muted-foreground">
              Token usage is logged per request for cost tracking.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
