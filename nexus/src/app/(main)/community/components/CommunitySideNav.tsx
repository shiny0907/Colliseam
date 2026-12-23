"use client";

import { fetchTagCounts } from "@/lib/api/tagCounts";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Hash, TrendingUp } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import { avatarUrl } from "@/ui/ds";
import UserHoverCard from "@/ui/ds/UserHoverCard";
import { tagHref } from "@/lib/search";

type Tag = { id: string; name: string; slug?: string; num_posts?: number };
type Person = { id: string; username: string; full_name?: string; avatar_url?: string; aboutme?: { title?: string } | null; skills?: string[] | null; followsYou?: boolean; score?: number };

// Right side of Community on wide screens: trending tags and people you could follow.
export default function CommunitySideNav() {
  const supabase = createClient();
  const { user } = useUser();
  const [tags, setTags] = useState<Tag[]>([]);
  const [people, setPeople] = useState<Person[]>([]);

  useEffect(() => {
    fetchTagCounts(supabase, 8).then((t) => setTags(t as unknown as Tag[]));
  }, []);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: following }, { data: followers }, { data: me }, { data }] = await Promise.all([
        supabase.from("user_follows").select("followed_id").eq("follower_id", user.id),
        supabase.from("user_follows").select("follower_id").eq("followed_id", user.id),
        supabase.from("profiles").select("skills").eq("id", user.id).maybeSingle(),
        supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, skills").limit(200),
      ]);
      const skip = new Set([user.id, ...((following || []) as any[]).map((f) => f.followed_id)]);
      const fans = new Set(((followers || []) as any[]).map((f) => f.follower_id));
      const mine = new Set((((me as any)?.skills as string[]) || []).map((s) => s.toLowerCase()));
      // people who follow you come first (Follow back), then people with skills you share or that fill a gap
      const ranked = ((data as Person[]) || [])
        .filter((p) => !skip.has(p.id) && p.username)
        .map((p) => ({ ...p, followsYou: fans.has(p.id), score: (fans.has(p.id) ? 10 : 0) + (p.skills || []).filter((s) => mine.has(s.toLowerCase())).length }))
        .sort((a, b) => b.score - a.score || a.username.localeCompare(b.username));
      setPeople(ranked.slice(0, 4));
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
              <Link href={tagHref(t.name)} className="ds-row py-2">
                <span className="flex size-8 items-center justify-center rounded-lg bg-blackLight text-white/60">
                  <Hash size={16} strokeWidth={1.75} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-white">{t.name}</span>
                  {t.num_posts !== undefined && <span className="block text-xs text-white/50">{t.num_posts} {t.num_posts === 1 ? "post" : "posts"}</span>}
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
                <UserHoverCard username={p.username} className="min-w-0 flex-1">
                  <Link href={`/profile/${p.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <img src={avatarUrl(p.avatar_url)} alt="" className="size-10 shrink-0 rounded-full bg-blackLight object-cover" />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-white">{p.full_name || p.username}</span>
                      <span className="block truncate text-xs text-white/50">{p.followsYou ? "Follows you" : p.aboutme?.title || `@${p.username}`}</span>
                    </span>
                  </Link>
                </UserHoverCard>
                <UserFollowButton
                  targetUsername={p.username}
                  initialIsFollowing={false}
                  initialIsFollowed={!!p.followsYou}
                  classNames={{ base: "shrink-0 min-w-[104px]" }}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </aside>
  );
}
