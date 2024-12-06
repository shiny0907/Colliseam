"use server"
import { supabase } from "@/utils/supabase/superclient"
import { createClient } from "@/utils/supabase/server"

export async function createDiscussion(projectName, category, chName, title, description) {
    try{
        {/*
            A Discussion table needs:
                Project Discussion Table:
                    - Name format: projectName_category_chName_discussion# (e.g. "Project1_Main_Frontend_discussion1")
                Outside:
                    - Name of Discussion
                    - Description
                    - Date Created
                    - Created By
                Inside:
                    - Name of Discussion at the top instead of "Chat"
                    - Like group chat
        */}
        let tableName = projectName + "_" + category + "_" + chName + "_" + title + "_discussion"
        // Create a new table for the discussion
        const { data: tableData, error } = await supabase.rpc("create_project_msg_table", {
            table_name: tableName.toString(),
        });
        if (error) {
            console.log("Error creating new PROJECT message table:", error.message);
            throw error;
        }
        if(!error) {
            console.log("New Message Table Created for", projectName, "With name of", tableName);
        }

        // Add discussion to organizer table
        let create = await addDiscussionToOrganizer(projectName, category, chName, title, description, tableName);
        if (create) {
            console.log("Discussion added to organizer table");
            return true;
        }

        

    } catch (error) {
        console.log("Error creating new message table:", error.message);
        return false;
    }
}

async function addDiscussionToOrganizer(projectName, category, chName, title, description, tableName) {
    try {
        // Add discussion to organizer table
        const supabase2 = createClient();
        const { data: {user}, error: userError } = await supabase2.auth.getUser();
        if (userError) {
            console.log("Error getting user data:", userError.message);
            throw userError;
        }
        const { data: profileData, error: profileError } = await supabase2
            .from("profiles")
            .select("username")
            .eq("id", user.id)
            .single()
        if (profileError) {
            console.log("Error getting profile data:", profileError.message);
            throw profileError;
        }
        const { data: discussionOrganizer, error: discussionOrganizerError } = await supabase2
            .from("project_discussions")
            .insert([
                {
                    projectName: projectName,
                    categoryName: category,
                    channelName: chName,
                    discussionName: title,
                    description: description,
                    createdBy: profileData.username, // Change to username later
                    description: description,
                    tableName: tableName,
                }
            ])
        
        if (discussionOrganizerError) {
            console.log("Error adding discussion to organizer table:", discussionOrganizerError.message);
            throw discussionOrganizerError;
        }
        if(!discussionOrganizerError) {
            console.log("Discussion added to organizer table");
            return true;
        }

    } catch (error) {
        console.log("Error adding discussion to organizer table:", error.message);
        return false;
    }
}