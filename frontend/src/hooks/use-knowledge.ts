"use client";

import { useEffect, useState } from "react";

import { knowledgeApi } from "@/lib/api/knowledge";
import type { KnowledgeSource } from "@/lib/constants";

export function useKnowledge() {
  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadSources() {
      setIsLoading(true);
      try {
        const response = await knowledgeApi.list();
        if (isMounted) setSources(response.data);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadSources();

    return () => {
      isMounted = false;
    };
  }, []);

  return { sources, isLoading };
}
