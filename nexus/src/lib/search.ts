"use client";
// One search for tags, people, projects and posts. Used by the Explore search box (suggestions as you type)
// and the /search page (everything, with tag filters). It reads the tables and matches in the browser,
// which is fine at this size; a database search function can replace `loadIndex` and `searchPosts` later.
import { createClient } from "@/utils/supabase/client";
import type { PostCardData } from "@/ui/ds/PostCard";

export type SearchTag = { id: string; name: string; description?: string | null; posts: number; followers: number };
export type SearchPerson = {
  id: string;
  username: string;
  full_name: string | null;
  avatar_url: string | null;
  title: string;
  bio: string;
  skills: string[];
};
export type SearchProject = {
  id: number;
  name: string;
  description: string;
  avatar_url: string | null;
  tags: string[];
  looking_for: string[];
  owner_username: string;
};

type Index = { tags: SearchTag[]; people: SearchPerson[]; projects: SearchProject[]; at: number };
let cache: Index | null = null;
let pending: Promise<Index> | null = null;

// words in the query; every word has to be found somewhere in the item
export const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);
// a word counts when something starts with it ("rea" finds React, not Procreate)
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hit = (hay: (string | null | undefined)[], ws: string[]) => {
  const text = hay.filter(Boolean).join(" ").toLowerCase();
  return ws.every((w) => new RegExp(`(^|[^a-z0-9])${esc(w)}`).test(text));
};
// better matches first: the name starts with the query, then contains it
const rank = (name: string, q: string) => {
  const n = name.toLowerCase();
  const s = q.trim().toLowerCase();
  return n === s ? 0 : n.startsWith(s) ? 1 : n.includes(s) ? 2 : 3;
};

export async function loadIndex(fresh = false): Promise<Index> {
  if (!fresh && cache && Date.now() - cache.at < 30_000) return cache;
  if (pending) return pending;
  const supabase = createClient();
  pending = (async () => {
    const [{ data: tags }, { data: postTags }, { data: people }, { data: projects }] = await Promise.all([
      supabase.from("tags").select("*").limit(500),
      supabase.from("post_tags").select("tag_id").limit(5000),
      supabase.from("profiles").select("id, username, full_name, avatar_url, aboutme, skills").limit(500),
      supabase.from("projects").select("id, name, description, avatar_url, tags, looking_for, owner_username, private").limit(500),
    ]);
    const counts = new Map<string, number>();
    ((postTags as any[]) || []).forEach((r) => counts.set(String(r.tag_id), (counts.get(String(r.tag_id)) || 0) + 1));
    const index: Index = {
      at: Date.now(),
      tags: ((tags as any[]) || []).map((t) => ({
        id: String(t.id),
        name: t.name,
        description: t.description ?? null,
        posts: counts.get(String(t.id)) || 0,
        followers: Number(t.num_followers) || 0,
      })),
      people: ((people as any[]) || [])
        .filter((p) => p.username)
        .map((p) => ({
          id: p.id,
          username: p.username,
          full_name: p.full_name,
          avatar_url: p.avatar_url,
          title: p.aboutme?.title || "",
          bio: p.aboutme?.bio || "",
          skills: Array.isArray(p.skills) ? p.skills : [],
        })),
      projects: ((projects as any[]) || [])
        .filter((p) => !p.private)
        .map((p) => ({
          id: p.id,
          name: p.name,
          description: p.description || "",
          avatar_url: p.avatar_url,
          tags: Array.isArray(p.tags) ? p.tags : [],
          looking_for: (Array.isArray(p.looking_for) ? p.looking_for : []).map((r: any) => (typeof r === "string" ? r : r?.role)).filter(Boolean),
          owner_username: p.owner_username || "",
        })),
    };
    cache = index;
    return index;
  })().finally(() => (pending = null));
  return pending;
}

// tags, people and projects that match the words; chosen tags narrow projects and people too
export function match(index: Index, q: string, chosen: string[] = []) {
  const ws = words(q);
  const lower = chosen.map((t) => t.toLowerCase());
  const has = (list: string[]) => lower.every((t) => list.some((x) => x.toLowerCase() === t));
  const tags = ws.length
    ? index.tags.filter((t) => !lower.includes(t.name.toLowerCase()) && hit([t.name], ws)).sort((a, b) => rank(a.name, q) - rank(b.name, q) || b.posts - a.posts)
    : [];
  const people = (ws.length || lower.length)
    ? index.people
        .filter((p) => (!ws.length || hit([p.full_name, p.username, p.title, ...p.skills], ws)) && (!lower.length || has(p.skills)))
        .sort((a, b) => rank(a.full_name || a.username, q) - rank(b.full_name || b.username, q))
    : [];
  const projects = (ws.length || lower.length)
    ? index.projects
        .filter((p) => (!ws.length || hit([p.name, p.description, p.owner_username, ...p.tags, ...p.looking_for], ws)) && (!lower.length || has([...p.tags, ...p.looking_for])))
        .sort((a, b) => rank(a.name, q) - rank(b.name, q))
    : [];
  return { tags, people, projects };
}

// posts with all the chosen tags whose title, text, type or author match the words; newest first
// authors: only posts by these user ids (a project page shows its team's posts)
export async function searchPosts(q: string, chosen: string[], viewerId?: string, authors?: string[]): Promise<PostCardData[]> {
  const supabase = createClient();
  const ws = words(q);
  const [{ data: posts }, { data: blocks }, { data: postTags }, { data: tags }, { data: people }] = await Promise.all([
    supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(500),
    supabase.from("content_blocks").select("id, post_id, type, content, position").limit(5000),
    supabase.from("post_tags").select("post_id, tag_id").limit(5000),
    supabase.from("tags").select("id, name").limit(500),
    supabase.from("profiles").select("id, username, full_name, avatar_url").limit(500),
  ]);
  const tagName = new Map(((tags as any[]) || []).map((t) => [String(t.id), t.name as string]));
  const who = new Map(((people as any[]) || []).map((p) => [p.id, p]));
  const lower = chosen.map((t) => t.toLowerCase());
  const found = ((posts as any[]) || [])
    .map((p) => {
      const pb = ((blocks as any[]) || []).filter((b) => b.post_id === p.id).sort((a, b) => a.position - b.position);
      const pt = ((postTags as any[]) || []).filter((r) => r.post_id === p.id).map((r) => tagName.get(String(r.tag_id))).filter(Boolean) as string[];
      const a = who.get(p.user_id);
      return { p, pb, pt, a };
    })
    .filter(({ p, pb, pt, a }) => {
      if (authors && !authors.includes(p.user_id)) return false;
      if (lower.length && !lower.every((t) => pt.some((x) => x.toLowerCase() === t))) return false;
      if (!ws.length) return true;
      return hit([p.title, p.description, p.type, a?.username, a?.full_name, ...pt, ...pb.filter((b) => b.type === "text").map((b) => b.content)], ws);
    })
    // a word in the title counts more than one in the text
    .sort((x, y) => Number(hit([y.p.title], ws)) - Number(hit([x.p.title], ws)) || String(y.p.created_at).localeCompare(String(x.p.created_at)));

  const ids = found.map((f) => f.p.id);
  const [liked, saved] = viewerId && ids.length
    ? await Promise.all([
        supabase.from("post_likes").select("post_id").eq("user_id", viewerId).in("post_id", ids),
        supabase.from("bookmarks").select("post_id").eq("user_id", viewerId).in("post_id", ids),
      ])
    : [{ data: [] }, { data: [] }];
  const likedSet = new Set(((liked.data as any[]) || []).map((r) => r.post_id));
  const savedSet = new Set(((saved.data as any[]) || []).map((r) => r.post_id));

  return found.map(({ p, pb, pt, a }) => ({
    id: String(p.id),
    title: p.title || "",
    createdAt: p.created_at,
    updatedAt: p.updated_at,
    type: p.type,
    author: { username: a?.username || "", fullName: a?.full_name, avatar: a?.avatar_url },
    blocks: pb.length ? pb : undefined,
    body: pb.length ? undefined : p.description || undefined,
    tags: pt,
    likeCount: p.like_count || 0,
    commentCount: p.comment_count || 0,
    shareCount: p.share_count || 0,
    liked: likedSet.has(p.id),
    bookmarked: savedSet.has(p.id),
  }));
}

// tags you follow, and following one
export async function followedTags(): Promise<string[]> {
  const { data } = await createClient().rpc("get_followed_tags", { max: 100 } as any);
  return ((data as any[]) || []).map((t) => t?.name).filter(Boolean);
}
export async function toggleTagFollow(name: string): Promise<boolean | null> {
  const { data, error } = await createClient().rpc("toggle_tag_follow", { target_tag: name } as any);
  return error ? null : !!data;
}

export const searchHref = (q: string, tags: string[] = []) => {
  const p = new URLSearchParams();
  if (q.trim()) p.set("q", q.trim());
  if (tags.length) p.set("t", tags.join(","));
  const s = p.toString();
  return `/search${s ? `?${s}` : ""}`;
};
export const tagHref = (name: string) => searchHref("", [name]);
