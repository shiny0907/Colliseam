import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const supabase = createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;

    const { projectId, discussionName, description, channelId, channelUUID, categoryId } = await request.json();

    // First create a chat for the discussion
    const { data: chatData, error: chatError } = await supabase
      .from("chats")
      .insert([{
        type: "discussion",
        project_id: projectId,
        channel_id: channelUUID 
      }])
      .select()
      .single();

    if (chatError) {
      console.error("Error creating chat:", chatError);
      return NextResponse.json({ error: "Failed to create chat" }, { status: 500 });
    }

    // Create the discussion with the chat relation
    const { data: discussionData, error: discussionError } = await supabase
      .from("project_discussions")
      .insert([{
        creator_id: user?.id,
        project_id: projectId,
        discussion_name: discussionName,
        channel_parent: channelUUID,
        description: description,
        chat_relation: chatData.id,
        category_parent: categoryId,
      }])
      .select()
      .single();

    if (discussionError) {
      console.error("Error creating discussion:", discussionError.message);
      // Clean up the created chat if discussion creation fails
      await supabase.from("chats").delete().eq("id", chatData.id);
      return NextResponse.json({ error: "Failed to create discussion" }, { status: 500 });
    }

    // Update the chat with the discussion parent
    const { error: updateChatError } = await supabase
      .from("chats")
      .update({ discussion_parent: discussionData.id })
      .eq("id", chatData.id);

    if (updateChatError) {
      console.error("Error updating chat:", updateChatError);
      // Note: We don't roll back here as the core functionality is still working
    }

    return NextResponse.json(discussionData);
  } catch (error) {
    console.error("Error in discussion creation:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
