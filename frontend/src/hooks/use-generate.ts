"use client";

import { useState } from "react";

import type {
  GeneratePostRequest,
  GeneratePostResponse,
} from "@/lib/constants";
import { aiApi } from "@/lib/api/ai";

export function useGenerate() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate(data: GeneratePostRequest) {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await aiApi.generatePost(data);
      return response.data as GeneratePostResponse;
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Unable to generate post.";
      setError(message);
      throw caught;
    } finally {
      setIsGenerating(false);
    }
  }

  return { generate, isGenerating, error };
}
