"use client";
// One post on its own page, like Threads: the whole post in the order it was written, replies under it.
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, FileQuestion } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useProfile, useUser } from "@/lib/store/zustand/user";
import PostCard, { type PostCardData } from "@/ui/ds/PostCard";
import Replies from "@/ui/ds/Replies";
import PostEditor from "@/ui/ds/composer/PostEditor";

async function loadPost(id: string, userId?: string): Promise<PostCardData | null> {
  const supabase = createClient();
  const { data: p } = await supabase.from("posts").select("*").eq("id", id).maybeSingle();
  if (!p) return null;
  const [author, blocks, tags, liked, saved] = await Promise.all([
    supabase.from("profiles").select("username, full_name, avatar_url").eq("id", p.user_id).maybeSingle(),
    supabase.from("content_blocks").select("id, type, content, position").eq("post_id", id).order("position", { ascending: true }),
    supabase.from("post_tags").select("tags(name)").eq("post_id", id),
    userId ? supabase.from("post_likes").select("id").eq("post_id", id).eq("user_id", userId).limit(1) : Promise.resolve({ data: [] as any[] }),
    userId ? supabase.from("bookmarks").select("id").eq("post_id", id).eq("user_id", userId).limit(1) : Promise.resolve({ data: [] as any[] }),
  ]);
  const a = author.data as any;
  return {
    id: String(p.id),
    title: p.title || "",
    createdAt: p.created_at || new Date().toISOString(),
    updatedAt: p.updated_at,
    type: p.type,
    author: { username: a?.username || "", fullName: a?.full_name, avatar: a?.avatar_url },
    blocks: ((blocks.data as any[]) || []).length ? (blocks.data as any[]) : undefined,
    body: p.description || undefined,
    tags: ((tags.data as any[]) || []).map((r) => r.tags?.name).filter(Boolean),
    likeCount: p.like_count || 0,
    commentCount: p.comment_count || 0,
    shareCount: p.share_count || 0,
    liked: !!(liked.data as any[])?.length,
    bookmarked: !!(saved.data as any[])?.length,
  };
}

export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const user = useUser((s) => s.user);
  const [post, setPost] = useState<PostCardData | null | undefined>(undefined);
  const [replies, setReplies] = useState<number | null>(null);
  const { profile } = useProfile();
  const search = useSearchParams();
  // ?edit=1 opens the post in the editor, only for its author
  const editing = search.get("edit") === "1" && !!post && !!profile?.username && profile.username === post.author.username;
  const stopEditing = (saved: boolean) => {
    router.replace(`/post/${id}`, { scroll: false });
    if (saved) loadPost(decodeURIComponent(id), user?.id).then((p) => p && setPost(p));
  };

  useEffect(() => {
    let live = true;
    setPost(undefined);
    loadPost(decodeURIComponent(id), user?.id).then((p) => live && setPost(p));
    return () => {
      live = false;
    };
  }, [id, user?.id]);

  // arriving from the replies button: go to the replies
  useEffect(() => {
    if (post && window.location.hash === "#replies") setTimeout(() => document.getElementById("replies")?.scrollIntoView({ behavior: "smooth" }), 50);
  }, [post]);

  const back = () => (window.history.length > 1 ? router.back() : router.push("/community"));

  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col gap-4 px-4 pb-24 pt-4 text-white md:px-6 md:pt-6">
      <div className="flex items-center gap-2">
        <button type="button" onClick={back} className="ds-icon-btn -ml-2" aria-label="Back">
          <ArrowLeft className="size-5" strokeWidth={1.75} />
        </button>
        <h1 className="text-base font-bold">{editing ? "Edit post" : "Post"}</h1>
      </div>

      {post === undefined ? (
        <div className="ds-card ds-card-pad flex animate-pulse flex-col gap-4">
          <div className="flex items-center gap-3">
            <span className="size-12 rounded-full bg-blackLight" />
            <span className="flex flex-col gap-2">
              <span className="h-3 w-36 rounded bg-blackLight" />
              <span className="h-3 w-24 rounded bg-blackLight" />
            </span>
          </div>
          <span className="h-6 w-2/3 rounded bg-blackLight" />
          <span className="h-3 w-full rounded bg-blackLight" />
          <span className="h-3 w-5/6 rounded bg-blackLight" />
          <span className="h-64 w-full rounded-xl bg-blackLight" />
        </div>
      ) : post === null ? (
        <div className="ds-card flex flex-col items-center px-6 py-16 text-center">
          <span className="mb-3 flex size-12 items-center justify-center rounded-full bg-blackLight text-white/60">
            <FileQuestion className="size-5" strokeWidth={1.75} />
          </span>
          <p className="font-semibold">This post is not here</p>
          <p className="mt-1 text-sm text-white/60">It may have been deleted, or the link is wrong.</p>
          <Link href="/community" className="ds-btn ds-btn-primary mt-5">
            Go to Community
          </Link>
        </div>
      ) : (
        <>
          {editing ? (
            <PostEditor key={post.id} post={post} onDone={stopEditing} />
          ) : (
            <PostCard post={{ ...post, commentCount: replies ?? post.commentCount }} full />
          )}
          {!editing && <Replies postId={post.id} postAuthor={post.author.fullName?.split(" ")[0] || post.author.username} onCount={setReplies} />}
        </>
      )}
    </div>
  );
}
