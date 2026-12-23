"use client";
// Project feed: what the people on this team post on Colliseam, newest first.
import { useEffect, useState } from "react";
import { Newspaper } from "lucide-react";
import { useUser } from "@/lib/store/zustand/user";
import { searchPosts } from "@/lib/search";
import PostCard from "@/ui/ds/PostCard";
import { EmptyState } from "@/ui/ds";

type Posts = Awaited<ReturnType<typeof searchPosts>>;

export default function TeamFeed({ memberIds }: { memberIds: string[] }) {
  const me = useUser((s) => s.user);
  const [posts, setPosts] = useState<Posts | null>(null);
  useEffect(() => {
    searchPosts("", [], me?.id, memberIds).then(setPosts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.id, memberIds.join()]);

  return (
    <div className="scroll min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4 px-4 py-6 md:px-6">
        {posts === null ? (
          [0, 1, 2].map((i) => <div key={i} className="ds-card h-40 animate-pulse" />)
        ) : posts.length ? (
          posts.map((p) => <PostCard key={p.id} post={p} onRemoved={() => setPosts((ps) => ps!.filter((x) => x.id !== p.id))} />)
        ) : (
          <div className="pt-10">
            <EmptyState icon={<Newspaper size={22} strokeWidth={1.75} />} title="Nothing from the team yet" body="When someone on the team posts on Colliseam, it shows up here." />
          </div>
        )}
      </div>
    </div>
  );
}
