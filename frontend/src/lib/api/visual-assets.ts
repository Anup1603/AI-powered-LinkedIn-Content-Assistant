import apiClient from "./client";

// The backend records a VisualAsset row with a template URL. Actual image
// rendering happens client-side (html-to-image) in the Visual Studio page.
// There is no list/delete endpoint yet — only the three create endpoints below.

export interface VisualAsset {
  id: string;
  postId: string | null;
  type: "QUOTE_CARD" | "BANNER" | "AI_IMAGE_PLACEHOLDER";
  url: string;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface QuoteCardDto {
  postId?: string;
  quote: string;
  attribution?: string;
  accentColor?: string;
  metadata?: Record<string, unknown>;
}

export interface BannerDto {
  postId?: string;
  title: string;
  subtitle?: string;
  accentColor?: string;
  metadata?: Record<string, unknown>;
}

export interface AiImageDto {
  postId?: string;
  prompt: string;
  url?: string;
}

export const visualAssetsApi = {
  // POST /visual-assets/quote-card
  createQuoteCard: (data: QuoteCardDto) =>
    apiClient.post<VisualAsset>("/visual-assets/quote-card", data),
  // POST /visual-assets/banner
  createBanner: (data: BannerDto) =>
    apiClient.post<VisualAsset>("/visual-assets/banner", data),
  // POST /visual-assets/ai-image (placeholder — generation disabled in Phase 1)
  createAiImage: (data: AiImageDto) =>
    apiClient.post<VisualAsset>("/visual-assets/ai-image", data),
};
