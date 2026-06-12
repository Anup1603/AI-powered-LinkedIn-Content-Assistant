// Current-user (account) API service
import apiClient from "./client";

export interface UserProfile {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  updatedAt: string;
}

export const userApi = {
  me: () => apiClient.get<UserProfile>("/users/me"),
  update: (data: { name?: string }) =>
    apiClient.put<UserProfile>("/users/me", data),
};
