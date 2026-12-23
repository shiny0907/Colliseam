"use server"
import { createClient } from "@/utils/supabase/server"
import { supabase as serviceRole } from "@/utils/supabase/superclient";
import { createNotification } from "@/lib/api/notifications/notifications";

// A server action: it creates the chat right here, as the signed-in person, rather than calling our own API
// over HTTP (a call from the server carries no sign-in). Groups are you and 2 to 19 others, with an optional name.
export async function createChat(participants: string[], type: string, name?: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const people = [...new Set(participants.filter(Boolean))];
  if (!user || !people.includes(user.id)) return { error: "Sign in to start a chat" };
  const kind = type === "group" ? "group" : "direct_message";
  if (kind === "group" && (people.length < 3 || people.length > 20)) return { error: "A group has 3 to 20 people" };
  if (kind === "direct_message" && people.length !== 2) return { error: "A direct chat has 2 people" };
  const title = kind === "group" ? (name || "").trim().slice(0, 50) || null : null;
  const { data: chat, error } = await serviceRole.from("chats").insert([{ type: kind, ...(title ? { name: title } : {}) } as any]).select().single();
  if (error || !chat) return { error: "Couldn't start the chat" };
  const { error: e2 } = await serviceRole.from("chat_participants").insert(people.map((user_id) => ({ user_id, chat_id: (chat as any).id, chat_type: kind })) as any);
  if (e2) return { error: "Couldn't add everyone to the chat" };
  return { chat };
}

export async function handleMessageRequestNotification(userID: string, recipientID: string) {
    await createNotification({
        type: "message",
        title: "New Message",
        content: "Someone sent you a message",
        receiverId: recipientID,
        creatorId: userID,
        entityType: "user",
        entityId: recipientID,
        priority: "medium",
        actionUrl: `/messages`,
    });
}
  