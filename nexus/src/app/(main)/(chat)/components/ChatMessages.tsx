import React, { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import ListMessages from "./ListMessages";
import InitMessages from "@/lib/store/initialize/InitMessage";
import { ChatMessage } from "@/lib/store/zustand/messages";

export default async function ChatMessages({ chat_id }: { chat_id: number }) {
  const supabase = await createClient();
  console.log("Chat ID:", chat_id);

  const { data: messages, error } = await supabase
    .from("chat_messages")
    .select(
      `
      *,
      profiles:sender_id (
        id,
        username,
        full_name,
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

  const initialMessages = (messages || []).map((msg: any) => ({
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
          id: msg.profiles.id,
          username: msg.profiles.username,
          full_name: (msg.profiles as any).full_name || null,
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
