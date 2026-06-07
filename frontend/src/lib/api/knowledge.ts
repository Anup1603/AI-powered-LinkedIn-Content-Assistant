import apiClient from "./client";
import type { KnowledgeSource, KnowledgeSourceType } from "@/lib/constants";

export interface CreateKnowledgeSourceDto {
  title: string;
  type: KnowledgeSourceType;
  rawText?: string;
  originalUrl?: string;
  fileUrl?: string;
}

export const knowledgeApi = {
  list: () => apiClient.get<KnowledgeSource[]>("/knowledge-sources"),
  create: (data: CreateKnowledgeSourceDto) =>
    apiClient.post<KnowledgeSource>("/knowledge-sources", data),
  process: (id: string) =>
    apiClient.post<KnowledgeSource>(`/knowledge-sources/${id}/process`),
  delete: (id: string) => apiClient.delete(`/knowledge-sources/${id}`),
};
