"use server";
import { supabase } from "@/utils/supabase/superclient";

export async function getListMembers(prjName) {
    try {
        const { data, error } = await supabase.from("project_members").select("user_id").eq("project_name", prjName);
        if (error) throw error;

        return data;
    } catch (error) {
        console.log("Error getting project members(getListMembers):", error.message);
        return false;
    }
}

export async function getFullMembersList(prjName) {
    try {
        const { data, error } = await supabase.from("project_members").select("user_id, role").eq("project_name", prjName);

        if (error) throw error;

        return data;
    } catch (error) {
        console.log("Error getting project members (getFullMembersList):", error.message);
    }
}

// Is this even used? If so, I'm deleting the projects members column so use the project_members table instead - Don

// export async function getMemberRoles(prjName, userID) {
//     try {
//         const { data, error } = await supabase.from("projects").select("members").eq("name", prjName).single();

//         if (error) throw error;

//         if (userID) {
//             console.log("getMemberRoles:", data.members[userID].role);
//             return data.members[userID].role;
//         }
//     } catch (error) {
//         console.log("Error getting project members from project.members(getMemberRoles):", error.message);
//     }
// }

export async function getProjectNameByID(prjID) {
    try {
        const { data, error } = await supabase.from("projects").select("name").eq("id", prjID).single();
        if (error) {
            console.log("Error getting project name (getProjectNameByID):", error.message);
            throw error;
        }
        return data.name;
    } catch (error) {
        console.log("Error getting project name(getProjectNameByID):", error.message);
        return false;
    }
}
