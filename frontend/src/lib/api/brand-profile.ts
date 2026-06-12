import apiClient from "./client";
import type { BrandProfile } from "@/lib/constants";

export type UpdateBrandProfileDto = Partial<
  Pick<
    BrandProfile,
    | "headline"
    | "bio"
    | "audience"
    | "contentPillars"
    | "voiceRules"
    | "avoidRules"
    | "brandColors"
    | "logoUrl"
  >
>;

export const brandProfileApi = {
  get: () => apiClient.get<BrandProfile>("/brand-profile"),
  update: (data: UpdateBrandProfileDto) =>
    apiClient.put<BrandProfile>("/brand-profile", data),
};
