import apiClient from "./client";

export interface LinkedInConnection {
  connected: boolean;
  profileName?: string;
  expiresAt?: string;
}

export const linkedinApi = {
  getConnection: () => apiClient.get<LinkedInConnection>("/linkedin/connection"),
  startOAuth: () => apiClient.get<{ url: string }>("/linkedin/oauth/start"),
  disconnect: () => apiClient.post("/linkedin/disconnect"),
  publishPost: (postId: string) => apiClient.post(`/linkedin/publish/${postId}`),
};
