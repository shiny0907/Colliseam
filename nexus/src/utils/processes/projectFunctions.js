"use server";
import { supabase } from "@/utils/supabase/superclient";

export async function getListMembers(prjName) {
    try {
        const { data, error } = await supabase.from("projects").select("members").eq("name", prjName).single();
        if (error) {
            console.log("Error getting project members (getListMembers):", error.message);
            throw error;
        }
        let members = [];
        let user_ids = getIDS(data);
        for (const userID of user_ids) {
            members.push(userID);
        }
        return user_ids;
    } catch (error) {
        console.log("Error getting project members(getListMembers):", error.message);
        return false;
    }
}

export async function getFullMembersList(prjName) {
    try {
        const { data, error } = await supabase.from("projects").select("members").eq("name", prjName).single();

        if (error) throw error;

        return data.members;
    } catch (error) {
        console.log("Error getting project members from project.members(getFullMembersList):", error.message);
    }
}

export async function getMemberRoles(prjName, userID) {
    try {
        const { data, error } = await supabase.from("projects").select("members").eq("name", prjName).single();

        if (error) throw error;

        if (userID) {
            console.log("getMemberRoles:", data.members[userID].role);
            return data.members[userID].role;
        }
    } catch (error) {
        console.log("Error getting project members from project.members(getMemberRoles):", error.message);
    }
}

async function getIDS(data) {
    let ids = [];
    // Check if msg_list exists and is an object
    if (data.members && typeof data.members === "object" && !Array.isArray(data.members)) {
        // Extract the keys from the object
        const userIds = Object.keys(data.members);
        userIds.forEach((userId) => {
            ids.push(userId);
        });
    } else {
        console.error("members is not an object or is undefined(getIDS):", data.members);
    }
    return ids; // Ensure IDs are returned
}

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
