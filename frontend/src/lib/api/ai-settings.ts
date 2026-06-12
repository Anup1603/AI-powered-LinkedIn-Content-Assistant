// AI provider/model settings API service
import apiClient from "./client";

export interface ProviderModel {
  id: string;
  label: string;
}

export interface CatalogEntry {
  id: string;
  label: string;
  kind: "gemini" | "openai";
  baseUrl?: string;
  defaultModel: string;
  models: ProviderModel[];
  /** Whether this provider's API key is present in the backend .env. */
  configured: boolean;
}

export interface AiSettings {
  activeProvider: string;
  activeModel: string;
  fallbackProvider: string | null;
  fallbackModel: string | null;
}

export interface AiSettingsResponse {
  settings: AiSettings;
  catalog: CatalogEntry[];
}

export interface UpdateAiSettingsDto {
  activeProvider?: string;
  activeModel?: string;
  /** A provider id, or "none" to clear the fallback. */
  fallbackProvider?: string;
  fallbackModel?: string;
}

export const aiSettingsApi = {
  get: () => apiClient.get<AiSettingsResponse>("/ai-settings"),
  update: (data: UpdateAiSettingsDto) =>
    apiClient.put<AiSettingsResponse>("/ai-settings", data),
};
