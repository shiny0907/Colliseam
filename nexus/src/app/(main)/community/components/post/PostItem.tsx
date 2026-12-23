"use client";
// Feed posts (Community, profiles) shown with the design system's PostCard.
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import PostCard from "@/ui/ds/PostCard";

interface FeedPost {
  id: string;
  title: string;
  created_at: string;
  updated_at?: string | null;
  type?: string | null;
  tags?: string[];
  author: { username: string; avatar_url: string | null; full_name: string | null };
  contentBlocks: Array<{ id: string; type: "text" | "image"; content: string; position: number }>;
  like_count?: number;
  comment_count?: number;
  bookmark_count?: number;
  share_count?: number;
  has_liked?: boolean;
  has_bookmarked?: boolean;
}

const tagCache = new Map<string, Promise<string[]>>();
function loadTags(postId: string) {
  if (!tagCache.has(postId)) {
    const supabase = createClient();
    tagCache.set(
      postId,
      Promise.resolve(supabase.from("post_tags").select("tags(name)").eq("post_id", postId)).then(({ data }) =>
        ((data as any[]) || []).map((r) => r.tags?.name).filter(Boolean),
      ),
    );
  }
  return tagCache.get(postId)!;
}

export default function PostItem({ post, className }: { post: FeedPost; className?: string }) {
  const [tags, setTags] = useState<string[]>(post.tags || []);
  useEffect(() => {
    if (post.tags) return;
    let live = true;
    loadTags(post.id).then((t) => live && setTags(t));
    return () => {
      live = false;
    };
  }, [post.id, post.tags]);

  if (!post.author) return null;
  return (
    <PostCard
      className={className}
      post={{
        id: post.id,
        title: post.title,
        createdAt: post.created_at,
        updatedAt: post.updated_at,
        type: post.type,
        tags,
        author: { username: post.author.username, fullName: post.author.full_name, avatar: post.author.avatar_url },
        blocks: post.contentBlocks,
        likeCount: post.like_count,
        commentCount: post.comment_count,
        shareCount: post.share_count,
        liked: post.has_liked,
        bookmarked: post.has_bookmarked,
      }}
    />
  );
}
