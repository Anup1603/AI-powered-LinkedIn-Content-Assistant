import apiClient from "./client";

export const analyticsApi = {
  summary: () => apiClient.get("/analytics/summary"),
  createManualMetric: (postId: string, data: {
    impressions?: number;
    likes?: number;
    comments?: number;
    reposts?: number;
    notes?: string;
  }) => apiClient.post(`/posts/${postId}/manual-metrics`, data),
};
