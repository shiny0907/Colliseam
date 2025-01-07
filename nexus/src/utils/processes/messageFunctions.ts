"use server";
import { User } from "@supabase/supabase-js";
import { createClient } from "@/utils/supabase/server";
import { Json } from "@/lib/types/supabase";

export async function sendMessage(
  user: any,
  content: string,
  replyingTo: Json | null,
  images: Json | null,
  videos: Json | null,
  project_identifier: string,
  project: boolean,
  discussion: boolean,
  discussion_identifier: string,
  message_identifier: string,
  message: boolean,
) {
  try {
    const supabase2 = createClient();
    const { data, error }: { data: any; error: any } = await supabase2
      .from("messages")
      .insert({
        content: content,
        user_id: user?.id,
        replyingTo: replyingTo,
        images: images,
        videos: videos,
        project_identifier: project_identifier,
        project: project,
        discussion: discussion,
        discussion_identifier: discussion_identifier,
        message_identifier: message_identifier,
        message: message,
      })
      .select()
      .single();

    if (error) throw error;
    console.log("Messages table updated successfully");
    await updateMessageParticipants(user?.id, message_identifier, project_identifier, discussion_identifier, message, project, discussion, data.id);
  } catch (error) {
    console.error(`Error inserting message into the messages table:`, error);
  }
}

export async function updateMessageParticipants(
  user_id: string,
  message_identifier: string | null,
  project_identifier: string | null,
  discussion_identifier: string | null,
  message: boolean,
  project: boolean,
  discussion: boolean,
  message_id: number,
) {
  try {
    const supabase2 = createClient();
    const { error }: { error: any } = await supabase2
      .from("message_participants")
      .insert({
        user_id: user_id,
        message_identifier: message_identifier,
        project_identifier: project_identifier,
        discussion_identifier: discussion_identifier,
        message: message,
        project: project,
        discussion: discussion,
        message_id: message_id,
      })
      .single();

    if (error) throw error;
    console.log("Message participants table updated successfully");
  } catch (error) {
    console.error(`Error inserting message into the message participants table:`, error);
  }
}
