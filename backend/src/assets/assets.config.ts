import { mkdirSync } from 'fs';

// Local file storage location (per request: D:\AI-Linked-Storage). The DB keeps
// a served URL pointing back at GET /api/assets/:id/file. Swappable to object
// storage in production without changing the API.
export const ASSET_DIR = process.env.ASSET_STORAGE_DIR ?? 'D:\\AI-Linked-Storage';
export const APP_BASE_URL = process.env.APP_BASE_URL ?? 'http://localhost:5000';
export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

// Ensure the storage directory exists before multer writes to it.
try {
  mkdirSync(ASSET_DIR, { recursive: true });
} catch {
  // best-effort; the upload handler surfaces real write errors
}

export interface UploadedFileLike {
  originalname: string;
  filename: string;
  path: string;
  mimetype: string;
  size: number;
}
