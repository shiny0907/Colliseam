"use server"
import { createClient } from "@/utils/supabase/server"
import { getProjectInfo } from "./projects";
import { initializeKanbanBoard } from "./kanban";

export async function createChannel({ projectID, channelName, channelType, categoryID, user_id }: {projectID: number; channelName: string; channelType: string; categoryID: number; user_id: string}) {
  try {
    const supabase = await createClient()
    const project = await getProjectInfo(projectID)
    const { data: channel, error: channelError } = await supabase
    .from("project_channels")
    .insert({
      project_name: project?.name,
      project_id: projectID,
      channel_name: channelName,
      channel_type: channelType,
      creator: user_id,
      channel_parent: categoryID,
    })
    .select()
    .single();
    
    if (channelError) {
      throw new Error("Failed to create channel");
    }

    console.log("Channel created:", channel)
    
    // If channel type is kanban, initialize a kanban board for this channel
    if (channel && channelType === "Kanban") {
      await initializeKanbanBoard({
        channelId: channel.id.toString(),
        userId: user_id,
        name: channelName
      });
    }
    
    return { channel, channelError };
  } catch (error) {
    console.log(error);
    return { channel: null, channelError: error };
  }
}
