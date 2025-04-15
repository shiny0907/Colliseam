"use server"
import { createClient } from "@/utils/supabase/server"
import { getProjectInfo } from "./projects";
import { initializeKanbanBoard } from "./kanban-direct";

export async function createChannel({ projectID, channelName, channelType, categoryID, user_id }: {projectID: number; channelName: string; channelType: string; categoryID: number; user_id: string}) {
  try {
    // Validate inputs
    if (!projectID || isNaN(Number(projectID))) {
      throw new Error("Invalid project ID");
    }
    
    console.log("Category ID:", categoryID)
    if (!categoryID || isNaN(Number(categoryID))) {
      throw new Error("Invalid category ID");
    }
    
    // Ensure values are numbers
    const numericProjectID = Number(projectID);
    const numericCategoryID = Number(categoryID);
    
    const supabase = await createClient()
    const project = await getProjectInfo(numericProjectID)
    if (!project) {
      throw new Error("Error fetching project");
    }
    const { data: channel, error: channelError } = await supabase
    .from("project_channels")
    .insert({
      project_name: project?.name,
      project_id: numericProjectID,
      channel_name: channelName,
      channel_type: channelType,
      creator: user_id,
      channel_parent: numericCategoryID,
    })
    .select()
    .single();
    
    if (channelError) {
      console.error("Channel error details:", channelError);
      throw new Error(`Failed to create channel: ${channelError.message || JSON.stringify(channelError)}`);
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
