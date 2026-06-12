import apiClient from "./client";

// Backend LinkedIn module is a Phase-1 placeholder: OAuth and direct publishing
// are not enabled yet, so these endpoints return `connected: false` / `enabled:
// false` payloads describing the manual copy/publish fallback.

export interface LinkedInAccount {
  connected: boolean;
  provider?: string;
  message?: string;
}

export interface LinkedInAuthUrl {
  enabled: boolean;
  authUrl: string | null;
  message?: string;
}

export const linkedinApi = {
  // GET /linkedin/account
  getConnection: () => apiClient.get<LinkedInAccount>("/linkedin/account"),
  // GET /linkedin/auth-url
  getAuthUrl: () => apiClient.get<LinkedInAuthUrl>("/linkedin/auth-url"),
  // DELETE /linkedin/account
  disconnect: () => apiClient.delete("/linkedin/account"),
  // POST /linkedin/publish/:postId
  publishPost: (postId: string) => apiClient.post(`/linkedin/publish/${postId}`),
  // POST /linkedin/sync-status/:postId
  syncStatus: (postId: string) =>
    apiClient.post(`/linkedin/sync-status/${postId}`),
};
