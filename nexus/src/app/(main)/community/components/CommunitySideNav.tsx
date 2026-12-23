"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Hash, TrendingUp } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import { avatarUrl } from "@/ui/ds";

type Tag = { id: string; name: string; slug?: string; num_posts?: number };
type Person = { id: string; username: string; full_name?: string; avatar_url?: string };

// Right side of Community on wide screens: trending tags and people you could follow.
export default function CommunitySideNav() {
  const supabase = createClient();
  const { user } = useUser();
  const [tags, setTags] = useState<Tag[]>([]);
  const [people, setPeople] = useState<Person[]>([]);

  useEffect(() => {
    supabase
      .from("tags")
      .select("id, name, slug, num_posts")
      .order("num_posts", { ascending: false })
      .limit(8)
      .then(({ data }) => setTags((data as Tag[]) || []));
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: follows } = await supabase.from("user_follows").select("followed_id").eq("follower_id", user.id);
      const skip = new Set([user.id, ...((follows || []) as any[]).map((f) => f.followed_id)]);
      const { data } = await supabase.from("profiles").select("id, username, full_name, avatar_url").limit(20);
      setPeople(((data as Person[]) || []).filter((p) => !skip.has(p.id)).slice(0, 4));
    })();
  }, [user]);

  return (
    <aside className="ds-side-panel sticky top-0 h-[100dvh] overflow-y-auto text-white">
      <section className="flex flex-col gap-3 border-b border-blackLighter p-6">
        <h2 className="ds-h3 flex items-center gap-2">
          <TrendingUp size={18} strokeWidth={1.75} className="text-[#8FB4FF]" /> Trending tags
        </h2>
        <ul className="-mx-3 flex flex-col">
          {tags.map((t, i) => (
            <li key={t.id}>
              <Link href={`/explore?tag=${encodeURIComponent(t.name)}`} className="ds-row py-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-blackLight text-white/60">
                  <Hash size={16} strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">{t.name}</span>
                  {t.num_posts !== undefined && <span className="block text-xs text-white/50">{t.num_posts} posts</span>}
                </span>
                <span className="text-xs font-medium text-white/30">{i + 1}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {people.length > 0 && (
        <section className="flex flex-col gap-3 p-6">
          <h2 className="ds-h3">People to follow</h2>
          <ul className="flex flex-col gap-1">
            {people.map((p) => (
              <li key={p.id} className="flex items-center gap-3 py-1.5">
                <Link href={`/profile/${p.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                  <img src={avatarUrl(p.avatar_url)} alt="" className="size-10 shrink-0 rounded-full bg-blackLight object-cover" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-white">{p.full_name || p.username}</span>
                    <span className="block truncate text-xs text-white/50">@{p.username}</span>
                  </span>
                </Link>
                <UserFollowButton
                  targetUsername={p.username}
                  initialIsFollowing={false}
                  initialIsFollowed={false}
                  classNames={{ base: "ds-btn-sm min-w-[88px]" }}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
