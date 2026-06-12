// Assets API service (uploaded files + generated visuals)
import apiClient from "./client";

export type AssetKind = "IMAGE" | "PDF" | "PPTX" | "CARD" | "CAROUSEL";

export interface Asset {
  id: string;
  userId: string;
  postId: string | null;
  kind: AssetKind;
  name: string;
  mimeType: string;
  url: string;
  config: Record<string, unknown> | null;
  pageCount: number | null;
  sizeBytes: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAssetInput {
  file: Blob;
  filename: string;
  kind: AssetKind;
  name?: string;
  postId?: string;
  config?: unknown;
  pageCount?: number;
}

export const assetApi = {
  list: (params?: { postId?: string; kind?: AssetKind }) =>
    apiClient.get<Asset[]>("/assets", { params }),

  get: (id: string) => apiClient.get<Asset>(`/assets/${id}`),

  create: (data: CreateAssetInput) => {
    const form = new FormData();
    form.append("file", data.file, data.filename);
    form.append("kind", data.kind);
    if (data.name) form.append("name", data.name);
    if (data.postId) form.append("postId", data.postId);
    if (data.config !== undefined) form.append("config", JSON.stringify(data.config));
    if (data.pageCount !== undefined) form.append("pageCount", String(data.pageCount));
    return apiClient.post<Asset>("/assets", form);
  },

  update: (
    id: string,
    data: {
      name?: string;
      postId?: string;
      config?: unknown;
      // When replacing the rendered file in place (keeps the same asset id).
      file?: Blob;
      filename?: string;
      kind?: AssetKind;
      pageCount?: number;
    },
  ) => {
    // No new file → plain JSON update.
    if (!data.file) {
      const { name, postId, config } = data;
      return apiClient.put<Asset>(`/assets/${id}`, { name, postId, config });
    }
    // Replacing the file → multipart so the backend can swap it on disk.
    const form = new FormData();
    form.append("file", data.file, data.filename ?? "asset");
    if (data.name) form.append("name", data.name);
    if (data.postId) form.append("postId", data.postId);
    if (data.kind) form.append("kind", data.kind);
    if (data.config !== undefined) form.append("config", JSON.stringify(data.config));
    if (data.pageCount !== undefined) form.append("pageCount", String(data.pageCount));
    return apiClient.put<Asset>(`/assets/${id}`, form);
  },

  remove: (id: string) => apiClient.delete(`/assets/${id}`),
};

/** Convert a data URL (e.g. from html-to-image) into a Blob for upload. */
export function dataUrlToBlob(dataUrl: string): Blob {
  const [head, body] = dataUrl.split(",");
  const mime = /:(.*?);/.exec(head)?.[1] ?? "application/octet-stream";
  const bytes = atob(body);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: mime });
}
