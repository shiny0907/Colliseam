"use client";
// People you could follow or work with: people who follow you come first (Follow back), then people whose
// skills you share or who do what you don't. Used on Home and in Community's side panel.
import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useUser } from "@/lib/store/zustand/user";
import { UserFollowButton } from "@/app/(main)/ui/components/followButtons";
import { avatarUrl } from "@/ui/ds";
import UserHoverCard from "@/ui/ds/UserHoverCard";

type Person = { id: string; username: string; full_name?: string; avatar_url?: string; aboutme?: { title?: string } | null; skills?: string[] | null; followsYou?: boolean; score?: number };

export default function PeopleToMeet({ title = "People to follow", count = 4, className }: { title?: string; count?: number; className?: string }) {
  const { user } = useUser();
  const [people, setPeople] = useState<Person[] | null>(null);

  useEffect(() => {
    if (!user) return;
    const supabase = createClient();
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
      const ranked = ((data as Person[]) || [])
        .filter((p) => !skip.has(p.id) && p.username)
        .map((p) => ({ ...p, followsYou: fans.has(p.id), score: (fans.has(p.id) ? 10 : 0) + (p.skills || []).filter((s) => mine.has(s.toLowerCase())).length }))
        .sort((a, b) => b.score - a.score || a.username.localeCompare(b.username));
      setPeople(ranked.slice(0, count));
    })();
  }, [user, count]);

  if (!people?.length) return null;
  return (
    <section className={className}>
      <h2 className="ds-h3 mb-3">{title}</h2>
      <ul className="flex flex-col gap-1">
        {people.map((p) => (
          <li key={p.id} className="flex items-center gap-3 py-1.5">
            <UserHoverCard username={p.username} className="min-w-0 flex-1">
              <Link href={`/profile/${p.username}`} className="flex min-w-0 flex-1 items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={avatarUrl(p.avatar_url)} alt="" className="size-10 shrink-0 rounded-full bg-blackLight object-cover" />
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-white">{p.full_name || p.username}</span>
                  <span className="block truncate text-xs text-white/50">{p.followsYou ? "Follows you" : p.aboutme?.title || `@${p.username}`}</span>
                </span>
              </Link>
            </UserHoverCard>
            <UserFollowButton targetUsername={p.username} initialIsFollowing={false} initialIsFollowed={!!p.followsYou} classNames={{ base: "shrink-0 min-w-[104px]" }} />
          </li>
        ))}
      </ul>
    </section>
  );
}
