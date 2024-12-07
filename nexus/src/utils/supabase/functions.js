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

        // Add discussion to organizer table
        let create = await addDiscussionToOrganizer(projectName, category, chName, title, description, tableName);
        if (create) {
            console.log("Discussion added to organizer table");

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
        let creatorAvatarUrl = "";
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
        if(!profileError) {
            creatorAvatarUrl = await getAvatarUrlFormatted(profileData.username);
        }
        if(creatorAvatarUrl.toString().length > 0) {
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
                        identifier: projectName + "_" + category + "_" + chName,
                        creatorAvatar: profileData.avatar_url,
                        creatorID: user.id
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
        }

    } catch (error) {
        console.log("Error adding discussion to organizer table:", error.message);
        return false;
    }
}

export async function getDiscussionTable(prjName, category, chName) {
    try {
        // PrjName_Category_Chname
        const { data, error } = await supabase
            .from("project_discussions")
            .select("*")
            .eq("identifier", `${prjName}_${category}_${chName}`)
            .single();
        if (error) {
            console.log("Error getting discussion table:", error.message);
            throw error;
        }
        if(!error) {
            // console.log("Discussion table data:", data);
            return data;
        }
    } catch (error) {
        console.log("Error getting discussion table:", error.message);
        return false;
    }
}

export async function getAvatarUrlFormatted(username){
    try {
        const { data, error } = await supabase
            .from("profiles")
            .select("avatar_url")
            .eq("username", username)
            .single();
        if (error) {
            console.log("Error getting avatar url:", error.message);
            throw error;
        }
        if(!error) {
            console.log("Avatar url:", data.avatar_url);
            console.log("Formatted Avatar url:", `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${data.avatar_url}`);
            return `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${data.avatar_url}`;
        }
    } catch (error) {
        console.log("Error getting avatar url:", error.message);
        return false;
    }
}