"use client";
// Small shared pieces for people reaching people: sending a notification, and blocks.
import { createClient } from "@/utils/supabase/client";
import { avatarUrl } from "@/ui/ds";
import { readPrefs } from "@/lib/prefs";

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
  if (await blockBetween(n.from.id, n.to)) return;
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

/** Posts a message as `sender` in the project's #general chat (or its first chat channel). */
export async function postToGeneral(projectId: number, sender: string, content: string) {
  const supabase = createClient();
  const { data: chans } = await supabase.from("project_channels").select("id, channel_id, channel_name, channel_type").eq("project_id", projectId);
  const chats = ((chans as any[]) || []).filter((c) => String(c.channel_type).toLowerCase() === "chat");
  const ch = chats.find((c) => String(c.channel_name).toLowerCase() === "general") || chats[0];
  if (!ch) return false;
  let key = ch.channel_id as string | null;
  if (!key) {
    key = `ch-${ch.id}`;
    await supabase.from("project_channels").update({ channel_id: key } as any).eq("id", ch.id);
  }
  const { data: found } = await supabase.from("chats").select("id").eq("channel_id", key).maybeSingle();
  let chatId = (found as any)?.id as number | undefined;
  if (!chatId) {
    const now = new Date().toISOString();
    const { data: made } = await supabase.from("chats").insert({ type: "project_chat", project_id: projectId, channel_id: key, created_at: now, updated_at: now } as any).select("id").single();
    chatId = (made as any)?.id;
  }
  if (!chatId) return false;
  const { error } = await supabase.from("chat_messages").insert({ id: crypto.randomUUID(), content, chat_id: chatId, sender_id: sender, reply_to: null } as any);
  return !error;
}

/**
 * Project alerts: tells everyone watching one of `roles` (Settings > Notifications) that the project is looking
 * for it. Leaves out the team, the sender and anyone blocked either way. Returns how many people were told.
 * (Reads profiles in the browser, fine for the demo; a real launch would do this in a database function.)
 */
export async function sendProjectAlerts(project: { id: number; name: string }, roles: string[], from: Note["from"]) {
  const wanted = new Map(roles.filter(Boolean).map((r) => [r.trim().toLowerCase(), r.trim()]));
  if (!wanted.size) return 0;
  const supabase = createClient();
  const [{ data: people }, { data: team }, blocked] = await Promise.all([
    supabase.from("profiles").select("id, settings").limit(1000),
    supabase.from("project_members").select("user_id").eq("project_id", project.id),
    blockedIds(from.id),
  ]);
  const onTeam = new Set(((team as any[]) || []).map((m) => m.user_id));
  let told = 0;
  for (const p of (people as any[]) || []) {
    if (p.id === from.id || onTeam.has(p.id) || blocked.has(p.id)) continue;
    const hit = readPrefs(p.settings).alerts.map((a) => wanted.get(a.trim().toLowerCase())).find(Boolean);
    if (!hit) continue;
    await notify({
      type: "project_match",
      to: p.id,
      from,
      title: "Project alert",
      content: `${project.name} opened a role you watch: ${hit}`,
      url: `/project/${encodeURIComponent(project.name)}`,
      entity: { type: "project", id: String(project.id) },
    });
    told++;
  }
  return told;
}

// @username in a chat, reply or post (ui/ds/Mentions renders them as links and suggests people)
export const MENTION = /(^|[^\w@])@([\w][\w.-]{0,29}[\w]|[\w])/g;

/** Usernames written as @username in a text, once each. */
export function mentionedUsernames(text: string) {
  const out = new Set<string>();
  for (const m of (text || "").matchAll(MENTION)) out.add(m[2]);
  return [...out];
}

/** Tells everyone @mentioned in `text` (skipping you, `skip` and blocked people). `where`: "#general in StudySync". */
export async function notifyMentions(text: string, from: Note["from"], where: string, url: string, skip: string[] = []) {
  const names = mentionedUsernames(text).slice(0, 20);
  if (!names.length || !from.id) return 0;
  const [{ data }, blocked] = await Promise.all([createClient().from("profiles").select("id, username").in("username", names), blockedIds(from.id)]);
  const snippet = text.replace(/\s+/g, " ").trim();
  const short = snippet.length > 80 ? `${snippet.slice(0, 79)}…` : snippet;
  let told = 0;
  for (const p of (data as any[]) || []) {
    if (p.id === from.id || skip.includes(p.id) || blocked.has(p.id)) continue;
    await notify({ type: "mention", to: p.id, from, title: "Mentioned you", content: `${from.username} mentioned you in ${where}: “${short}”`, url });
    told++;
  }
  return told;
}
