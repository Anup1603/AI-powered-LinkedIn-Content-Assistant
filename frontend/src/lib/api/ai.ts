// AI Generation API service
import apiClient from "./client";
import type { GeneratePostRequest, GeneratePostResponse, Tone } from "@/lib/constants";

export interface RewriteRequest {
  text: string;
  action: "REWRITE" | "SHORTEN" | "EXPAND" | "IMPROVE" | "REPHRASE" | "CHANGE_TONE";
  tone?: Tone;
}

export interface RewriteResponse {
  rewrittenText: string;
  notes?: string[];
  usage: {
    provider: string;
    model: string;
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
}

// Matches the backend `suggestTopics` response shape (ai.service.ts).
export interface TopicSuggestion {
  title: string;
  angle: string;
  format: string;
  whyItWorks: string;
}

export interface SuggestTopicsResponse {
  topics: TopicSuggestion[];
  rawText?: string;
  usage: {
    provider: string;
    model: string;
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
}

export const aiApi = {
  generatePost: (data: GeneratePostRequest) =>
    apiClient.post<GeneratePostResponse>("/ai/generate-post", data),

  rewrite: (data: RewriteRequest) =>
    apiClient.post<RewriteResponse>("/ai/rewrite", data),

  suggestTopics: (data?: { theme?: string; count?: number }) =>
    apiClient.post<SuggestTopicsResponse>("/ai/suggest-topics", data ?? {}),

  generateVisualContent: (data: {
    template: "quote" | "banner" | "announcement" | "carousel";
    topic?: string;
    content?: string;
    slideCount?: number;
  }) =>
    apiClient.post<{
      content: Record<string, unknown>;
      rawText?: string;
      usage: { provider: string; model: string };
    }>("/ai/visual-content", data),
};
