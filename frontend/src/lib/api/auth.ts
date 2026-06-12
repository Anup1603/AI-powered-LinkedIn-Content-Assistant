import apiClient from "./client";

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthSession {
  accessToken: string;
  tokenType: string;
  user: {
    id: string;
    email: string;
    name?: string;
  };
}

// Phase 1 exposes a single owner-login endpoint for local testing. There is no
// /me or /logout on the backend yet, and the API routes are currently
// unguarded, so the app works without an explicit login during development.
export const authApi = {
  login: (data: LoginDto) => apiClient.post<AuthSession>("/auth/login", data),
};
