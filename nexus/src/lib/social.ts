"use client";
// Small shared pieces for people reaching people: sending a notification, and blocks.
import { createClient } from "@/utils/supabase/client";
import { avatarUrl } from "@/ui/ds";

type Note = {
  type: "mention" | "project_match" | "endorsement" | "project_update" | "project_invite" | "message";
  to: string;
  from: { id: string; username: string; avatar_url?: string | null };
  title: string;
  content: string;
  url: string;
  entity?: { type: string; id: string };
};

/** Drops a notification in someone's bell. Nobody is notified about their own actions. */
export async function notify(n: Note) {
  if (n.to === n.from.id) return;
  const now = new Date().toISOString();
  await createClient()
    .from("notifications")
    .insert({
      type: n.type,
      receiver_id: n.to,
      creator_id: n.from.id,
      title: n.title,
      content: n.content,
      action_url: n.url,
      entity_type: n.entity?.type ?? null,
      entity_id: n.entity?.id ?? null,
      image_url: avatarUrl(n.from.avatar_url),
      metadata: { username: n.from.username, avatar_url: n.from.avatar_url },
      is_read: false,
      is_archived: false,
      priority: "medium",
      created_at: now,
      updated_at: now,
    } as any);
}

/** Everyone you blocked and everyone who blocked you: each side stops seeing and reaching the other. */
export async function blockedIds(me?: string | null): Promise<Set<string>> {
  if (!me) return new Set();
  const supabase = createClient();
  const [{ data: mine }, { data: theirs }] = await Promise.all([
    supabase.from("user_blocks").select("blocked_id").eq("blocker_id", me),
    supabase.from("user_blocks").select("blocker_id").eq("blocked_id", me),
  ]);
  return new Set([...((mine as any[]) || []).map((r) => r.blocked_id), ...((theirs as any[]) || []).map((r) => r.blocker_id)]);
}

/** Who blocked whom between two people: "you" (you blocked them), "them" (they blocked you) or null. */
export async function blockBetween(me: string, other: string): Promise<"you" | "them" | null> {
  const { data } = await createClient().from("user_blocks").select("blocker_id, blocked_id").in("blocker_id", [me, other]).in("blocked_id", [me, other]);
  const rows = (data as any[]) || [];
  if (rows.some((r) => r.blocker_id === me && r.blocked_id === other)) return "you";
  if (rows.some((r) => r.blocker_id === other && r.blocked_id === me)) return "them";
  return null;
}

export async function setBlocked(me: string, other: string, block: boolean) {
  const supabase = createClient();
  return block
    ? supabase.from("user_blocks").insert({ blocker_id: me, blocked_id: other } as any)
    : supabase.from("user_blocks").delete().eq("blocker_id", me).eq("blocked_id", other);
}
