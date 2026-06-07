import apiClient from "./client";

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthSession {
  accessToken: string;
  user: {
    id: string;
    email: string;
    name?: string;
  };
}

export const authApi = {
  login: (data: LoginDto) => apiClient.post<AuthSession>("/auth/login", data),
  me: () => apiClient.get<AuthSession["user"]>("/auth/me"),
  logout: () => apiClient.post("/auth/logout"),
};
