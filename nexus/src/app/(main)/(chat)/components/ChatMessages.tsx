import React, { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import ListMessages from "./ListMessages";
import InitMessages from "@/lib/store/InitMessage";
import { ChatMessage } from "@/lib/store/messages";

export default async function ChatMessages({ chat_id }: { chat_id: number }) {
  const supabase = createClient();
  console.log("Chat ID: ", chat_id);
  const { data: messages } = await supabase
    .from("chat_messages")
    .select(
      `
      *,
      profiles!chat_messages_sender_id_fkey (
        id,
        username,
        avatar_url
      )
    `,
    )
    .eq("chat_id", chat_id)
    .order("created_at", { ascending: true });

  // console.log("Messages: ", messages);

  // console.log("Messages: ", messages);

  // const formattedMessages = (messages || []).map((msg) => ({
  //   id: msg.id,
  //   content: msg.content,
  //   created_at: msg.created_at,
  //   updated_at: msg.updated_at,
  //   chat_id: msg.chat_id,
  //   sender_id: msg.sender_id,
  //   attachments: msg.attachments,
  //   metadata: msg.metadata,
  //   read: msg.read,
  //   reply_to: msg.reply_to,
  //   is_edit: msg.is_edit,
  //   profiles: msg.profiles,
  // })) as ChatMessage[];

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ListMessages chat_id={chat_id} />
      <InitMessages messages={messages as ChatMessage[]} />
    </Suspense>
  );
}
