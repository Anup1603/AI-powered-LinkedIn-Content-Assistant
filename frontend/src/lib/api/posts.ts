// Posts API service
import apiClient from "./client";
import type { Post, PostFormat, PostStatus, Tone } from "@/lib/constants";

export interface CreatePostDto {
  title?: string;
  format: PostFormat;
  tone: Tone;
  content: string;
}

export interface UpdatePostDto {
  title?: string;
  format?: PostFormat;
  tone?: Tone;
  content?: string;
  status?: PostStatus;
}

export interface PostsQueryParams {
  status?: PostStatus;
  format?: PostFormat;
  from?: string;
  to?: string;
}

export const postsApi = {
  list: (params?: PostsQueryParams) =>
    apiClient.get<Post[]>("/posts", { params }),

  get: (id: string) =>
    apiClient.get<Post>(`/posts/${id}`),

  create: (data: CreatePostDto) =>
    apiClient.post<Post>("/posts", data),

  update: (id: string, data: UpdatePostDto) =>
    apiClient.put<Post>(`/posts/${id}`, data),

  schedule: (id: string, scheduledFor: string) =>
    apiClient.post<Post>(`/posts/${id}/schedule`, { scheduledFor }),

  markManualPublished: (
    id: string,
    data: { manualPostUrl?: string; publishedAt?: string; notes?: string },
  ) => apiClient.post<Post>(`/posts/${id}/mark-manual-published`, data),

  archive: (id: string) =>
    apiClient.post<Post>(`/posts/${id}/archive`),

  saveVersion: (id: string, content: string, reason?: string) =>
    apiClient.post(`/posts/${id}/versions`, { content, reason }),
};
