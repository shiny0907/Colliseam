"use client";
// Opens your direct chat with someone, starting one if you have never talked.
// A new chat respects who they take messages from (Settings > Privacy); an existing chat always opens.
// Errors carry a message ready to show.
import { createChat, handleMessageRequestNotification } from "@/lib/api/messages";
import { createClient } from "@/utils/supabase/client";
import { allowed, readPrefs } from "@/lib/prefs";
import { blockBetween } from "@/lib/social";

export async function openDirectChat(meId: string, other: { id: string; username: string }): Promise<string> {
  const chats = await fetch(`/api/messages?userId=${meId}`)
    .then((r) => r.json())
    .catch(() => ({}));
  const existing = (chats.chats || []).find((c: any) => c.type === "direct_message" && c.participants?.some((x: any) => x.id === other.id));
  let id = existing?.id;
  const block = await blockBetween(meId, other.id);
  if (block === "you") throw new Error(`You blocked @${other.username}. Unblock them from their profile first.`);
  if (block === "them") throw new Error(`You can't message @${other.username}`);
  if (!id) {
    const supabase = createClient();
    const [{ data: them }, { data: follows }] = await Promise.all([
      supabase.from("profiles").select("settings, full_name").eq("id", other.id).maybeSingle(),
      supabase.from("user_follows").select("id").eq("follower_id", other.id).eq("followed_id", meId).limit(1),
    ]);
    const who = readPrefs((them as any)?.settings).messages;
    const name = ((them as any)?.full_name || other.username).split(" ")[0];
    if (!allowed(who, !!(follows as any[])?.length)) throw new Error(who === "nobody" ? `${name} isn't taking new messages` : `${name} only takes messages from people they follow`);
    const made = await createChat([meId, other.id], "direct_message");
    id = made?.chat?.id;
    if (id) handleMessageRequestNotification(meId, other.id).catch(() => {});
  }
  if (!id) throw new Error("Couldn't open the chat. Try again.");
  return `/messages/u/${other.username}?type=direct_message&id=${btoa(String(id))}`;
}
