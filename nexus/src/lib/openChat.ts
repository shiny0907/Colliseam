"use client";
// Opens your direct chat with someone, starting one if you have never talked.
// Used by the profile page and the hover card's Message button.
import { createChat, handleMessageRequestNotification } from "@/lib/api/messages";

export async function openDirectChat(meId: string, other: { id: string; username: string }): Promise<string> {
  const chats = await fetch(`/api/messages?userId=${meId}`).then((r) => r.json());
  const existing = (chats.chats || []).find((c: any) => c.type === "direct_message" && c.participants?.some((x: any) => x.id === other.id));
  let id = existing?.id;
  if (!id) {
    const made = await createChat([meId, other.id], "direct_message");
    id = made?.chat?.id;
    if (id) handleMessageRequestNotification(meId, other.id).catch(() => {});
  }
  if (!id) throw new Error("Could not open the chat");
  return `/messages/u/${other.username}?type=direct_message&id=${btoa(String(id))}`;
}
