"use client";
import { useEffect } from "react";
import { Post, usePostsStore } from "../zustand/posts";

export default function InitPosts({ posts }: { posts: Post[] | null }) {
  useEffect(() => {
    if (posts) {
      // Set posts directly without resetting other state
      usePostsStore.setState((state) => ({
        ...state,
        posts: posts,
        isLoading: false,
      }));
    }
  }, [posts]);

  return null;
}
