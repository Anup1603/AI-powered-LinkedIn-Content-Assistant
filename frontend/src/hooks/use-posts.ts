"use client";

import { useEffect, useState } from "react";

import { postsApi, type PostsQueryParams } from "@/lib/api/posts";
import type { Post } from "@/lib/constants";

export function usePosts(params?: PostsQueryParams) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadPosts() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await postsApi.list(params);
        if (isMounted) setPosts(response.data);
      } catch (caught) {
        if (isMounted) {
          setError(
            caught instanceof Error ? caught.message : "Unable to load posts."
          );
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    }

    void loadPosts();

    return () => {
      isMounted = false;
    };
  }, [params]);

  return { posts, isLoading, error };
}
