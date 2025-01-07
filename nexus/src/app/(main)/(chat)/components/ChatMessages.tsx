import React, { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import ListMessages from "./ListMessages";
import InitMessages from "@/lib/store/InitMessage";
import { Imessage } from "@/lib/store/messages";

export default async function ChatMessages({
  identifier,
  isMessage,
  isProjectChat,
  isDiscussion,
}: {
  identifier: string;
  isMessage: boolean;
  isProjectChat: boolean;
  isDiscussion: boolean;
}) {
  const supabase = createClient();

  let theMessages: Imessage[] = [];

  if (isMessage) {
    const { data: messages } = await supabase
      .from("messages")
      .select("*, profiles!messages_user_id_fkey (id, username, avatar_url)")
      .eq("message_identifier", identifier);
    theMessages = (messages || []).map((msg) => ({
      content: msg.content,
      created_at: msg.created_at,
      discussion: msg.discussion,
      discussion_identifier: msg.discussion_identifier,
      id: msg.id,
      images: msg.images,
      message: msg.message,
      message_identifier: msg.message_identifier,
      project: msg.project,
      project_identifier: msg.project_identifier,
      read: msg.read,
      replyingTo: msg.replyingTo,
      user_id: msg.user_id,
      videos: msg.videos,
      is_edit: msg.is_edit,
      profiles: msg.profiles,
    })) as unknown as Imessage[];
  } else if (isProjectChat) {
    const { data: messages } = await supabase
      .from("messages")
      .select("*, profiles!messages_user_id_fkey (id, username, avatar_url)")
      .eq("project_identifier", identifier);
    theMessages = (messages || []).map((msg) => ({
      content: msg.content,
      created_at: msg.created_at,
      discussion: msg.discussion,
      discussion_identifier: msg.discussion_identifier,
      id: msg.id,
      images: msg.images,
      message: msg.message,
      message_identifier: msg.message_identifier,
      project: msg.project,
      project_identifier: msg.project_identifier,
      read: msg.read,
      replyingTo: msg.replyingTo,
      user_id: msg.user_id,
      videos: msg.videos,
      is_edit: msg.is_edit,
      profiles: msg.profiles,
    })) as unknown as Imessage[];
  } else if (isDiscussion) {
    const { data: messages } = await supabase
      .from("messages")
      .select("*, profiles!messages_user_id_fkey (id, username, avatar_url)")
      .eq("discussion_identifier", identifier);
    theMessages = (messages || []).map((msg) => ({
      content: msg.content,
      created_at: msg.created_at,
      discussion: msg.discussion,
      discussion_identifier: msg.discussion_identifier,
      id: msg.id,
      images: msg.images,
      message: msg.message,
      message_identifier: msg.message_identifier,
      project: msg.project,
      project_identifier: msg.project_identifier,
      read: msg.read,
      replyingTo: msg.replyingTo,
      user_id: msg.user_id,
      videos: msg.videos,
      is_edit: msg.is_edit,
      profiles: msg.profiles,
    })) as unknown as Imessage[];
  }

  // console.log(theMessages);
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ListMessages identifier={identifier} isMessage={isMessage} isProjectChat={isProjectChat} isDiscussion={isDiscussion} />
      <InitMessages messages={theMessages || []} />
    </Suspense>
  );
}
