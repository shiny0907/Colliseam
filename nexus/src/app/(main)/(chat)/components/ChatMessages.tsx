import React, { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import ListMessages from "./ListMessages";
import InitMessages from "@/lib/store/InitMessage";
import { ChatMessage } from "@/lib/store/messages";

export default async function ChatMessages({ chat_id }: { chat_id: number }) {
  const supabase = createClient();

  const { data: messages, error } = await supabase
    .from("chat_messages")
    .select(
      `
      *,
      profiles:sender_id (
        id,
        username,
        avatar_url
      ),
      read_status:message_read_status!message_id(
        read_at,
        user_id
      )
    `,
    )
    .eq("chat_id", chat_id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Error fetching messages:", error);
    return null;
  }

  const initialMessages = (messages || []).map((msg) => ({
    id: msg.id,
    content: msg.content,
    created_at: msg.created_at,
    updated_at: msg.updated_at,
    chat_id: msg.chat_id,
    sender_id: msg.sender_id,
    attachments: msg.attachments,
    metadata: msg.metadata,
    reply_to: msg.reply_to,
    is_edit: msg.is_edit,
    profiles: msg.profiles
      ? {
          // @ts-expect-error
          id: msg.profiles.id, // @ts-expect-error
          username: msg.profiles.username, // @ts-expect-error
          avatar_url: msg.profiles.avatar_url || "",
        }
      : null,
    read_status: msg.read_status,
  })) as ChatMessage[];

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ListMessages chat_id={chat_id} />
      <InitMessages messages={initialMessages} />
    </Suspense>
  );
}
