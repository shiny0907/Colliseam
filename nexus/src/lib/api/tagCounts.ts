import type { SupabaseClient } from "@supabase/supabase-js";

export type TagCount = { id: string; name: string; num_posts: number };

// Tags with how many posts use each, most used first.
// The tags table only has id and name, so the counts come from post_tags.
export async function fetchTagCounts(supabase: SupabaseClient<any>, limit = 500): Promise<TagCount[]> {
  const [{ data: tags }, { data: links }] = await Promise.all([
    supabase.from("tags").select("id, name").limit(2000),
    supabase.from("post_tags").select("tag_id").limit(20000),
  ]);
  const counts = new Map<string, number>();
  (links || []).forEach((l: any) => counts.set(String(l.tag_id), (counts.get(String(l.tag_id)) || 0) + 1));
  return ((tags || []) as { id: string; name: string }[])
    .map((t) => ({ id: String(t.id), name: t.name, num_posts: counts.get(String(t.id)) || 0 }))
    .sort((a, b) => b.num_posts - a.num_posts || a.name.localeCompare(b.name))
    .slice(0, limit);
}
