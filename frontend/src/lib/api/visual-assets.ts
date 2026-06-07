import apiClient from "./client";

export interface VisualAsset {
  id: string;
  postId?: string;
  template: string;
  imageUrl: string;
  createdAt: string;
}

export const visualAssetsApi = {
  list: (postId?: string) =>
    apiClient.get<VisualAsset[]>("/visual-assets", { params: { postId } }),
  create: (data: FormData) =>
    apiClient.post<VisualAsset>("/visual-assets", data, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  delete: (id: string) => apiClient.delete(`/visual-assets/${id}`),
};
