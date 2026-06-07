// AI Generation API service
import apiClient from "./client";
import type { GeneratePostRequest, GeneratePostResponse, Tone } from "@/lib/constants";

export interface RewriteRequest {
  text: string;
  action: "REWRITE" | "SHORTEN" | "EXPAND" | "IMPROVE" | "REPHRASE" | "CHANGE_TONE";
  tone?: Tone;
}

export interface RewriteResponse {
  text: string;
  usage: {
    provider: string;
    model: string;
    inputTokens: number;
    outputTokens: number;
    estimatedCostUsd: number;
  };
}

export interface TopicSuggestion {
  topic: string;
  format: string;
  reasoning: string;
}

export const aiApi = {
  generatePost: (data: GeneratePostRequest) =>
    apiClient.post<GeneratePostResponse>("/ai/generate-post", data),

  rewrite: (data: RewriteRequest) =>
    apiClient.post<RewriteResponse>("/ai/rewrite", data),

  suggestTopics: () =>
    apiClient.post<{ suggestions: TopicSuggestion[] }>("/ai/suggest-topics"),
};
