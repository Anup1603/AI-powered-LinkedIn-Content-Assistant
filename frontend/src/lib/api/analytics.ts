import apiClient from "./client";
import type { ManualMetric } from "@/lib/constants";

export interface UpsertManualMetricDto {
  postId: string;
  impressions?: number;
  likes?: number;
  comments?: number;
  reposts?: number;
  notes?: string;
}

export const analyticsApi = {
  listMetrics: () => apiClient.get<ManualMetric[]>("/analytics/manual-metrics"),
  upsertMetric: (data: UpsertManualMetricDto) =>
    apiClient.post<ManualMetric>("/analytics/manual-metrics", data),
};
