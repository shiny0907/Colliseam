"use client";

import { useEffect, useState } from "react";
import { getUserFeed } from "@/lib/api/posts/feed";
import PostRenderer from "../PostRenderer";
import Link from "next/link";
import Image from "next/image";
import { formatDistanceToNow } from "date-fns";
import { avatar_link_template } from "@/lib/types/links";
import PostItem from "../PostItem";

interface FeedPost {
  id: string;
  title: string;
  created_at: string;
  author: {
    username: string;
    avatar_url: string | null;
    full_name: string | null;
  };
  contentBlocks: Array<{
    id: string;
    type: "text" | "image";
    content: string;
    position: number;
  }>;
}

export default function FeedClient({ user_id }: { user_id: string }) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchPosts() {
      try {
        const fetchedPosts = await getUserFeed(user_id);
        setPosts(fetchedPosts);
      } catch (err) {
        console.error("Error fetching posts:", err);
        setError("Failed to load posts. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    fetchPosts();
  }, [user_id]);

  if (loading) {
    return (
      <div className="mx-auto mt-6 flex w-full max-w-2xl flex-col gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse rounded-lg bg-blackLight p-4">
            <div className="mb-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-gray-700"></div>
              <div className="h-4 w-1/4 rounded bg-gray-700"></div>
            </div>
            <div className="mb-2 h-4 w-3/4 rounded bg-gray-700"></div>
            <div className="mb-2 h-4 w-2/3 rounded bg-gray-700"></div>
            <div className="mb-2 h-32 w-full rounded bg-gray-700"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto mt-6 max-w-2xl rounded-lg bg-blackLight p-6 text-center">
        <h2 className="mb-2 text-xl text-red-400">Error</h2>
        <p className="text-white">{error}</p>
        <button onClick={() => window.location.reload()} className="mt-4 rounded-md bg-gray-800 px-4 py-2 transition-colors hover:bg-gray-700">
          Try Again
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="mx-auto mt-6 max-w-2xl rounded-lg bg-blackLight p-6 text-center">
        <h2 className="mb-2 text-xl text-white">No Posts Yet</h2>
        <p className="text-gray-400">Be the first to create a post or follow some users to see their posts here.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto mt-6 flex w-full max-w-2xl flex-col gap-6 pb-12">
      {posts.map((post) => (
        <PostItem key={post.id} post={post} />
      ))}
    </div>
  );
}
