"use server";
import { supabase } from "@/utils/supabase/superclient";
import { createClient } from "@/utils/supabase/server";
import { getUsernameByID, getUserIDByUsername } from "./profileFunctions";
import { updateUserQuestionaireStatus } from "./questionaireFunctions";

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

// Interactive actions

export async function acceptRequest(prjName, userID) {
    try {
        const supabase2 = createClient();
        const { data, error } = await supabase2.from("projects").select("members").eq("name", prjName).single();
        if (error) {
            console.log("Error getting project members (acceptRequest):", error.message);
            throw error;
        }
        const memberObject = {
            [userID]: {
                role: "member",
                addedAt: new Date().toISOString(),
            },
        };
        data.members = { ...data.members, ...memberObject };
        await supabase2.from("projects").update({ members: data.members }).eq("name", prjName);
        await updateUserQuestionaireStatus(userID, prjName, true);
        console.log("Member accepted successfully");

        return true;
    } catch (error) {
        console.log("Error adding user to project (acceptRequest):", error.message);
    }
}

export async function declineRequest(prjName, userID) {
    try {
        const supabase2 = createClient();
        const { data, error } = await supabase2.from("project_questionaire").select("statuses").eq("project_name", prjName).single();
        if (error) {
            console.log("Error getting project statuses from project_questionaire (declineRequest):", error.message);
            throw error;
        }
        const statusObject = {
            [userID]: {
                status: "declined",
                addedAt: new Date().toISOString(),
            },
        };
        data.statuses = { ...data.statuses, ...statusObject };
        await supabase2.from("project_questionaire").update({ statuses: data.statuses }).eq("name", prjName);
        console.log("Member declined successfully");
        await updateUserQuestionaireStatus(userID, prjName, false);
        return true;
    } catch (error) {
        console.log("Error getting project members (declineRequest):", error.message);
        return false;
    }
}

export async function kickMember(prjName, username) {
    try {
        const supabase2 = createClient();
        const userID = await getUserIDByUsername(username);
        const { data, error } = await supabase2.from("projects").select("members").eq("name", prjName).single();
        if (error) {
            console.log("Error getting project members (kickMember):", error.message);
            throw error;
        }
        delete data.members[userID];
        await supabase2.from("projects").update({ members: data.members }).eq("name", prjName);
        console.log("Member kicked successfully");
        return true;
    } catch (error) {
        console.log("Error getting project members (kickMember):", error.message);
        return false;
    }
}

export async function banMember(prjName, userID) {
    try {
        const supabase2 = createClient();
        const { data, error } = await supabase2.from("projects").select("bannedUsers").eq("name", prjName).single();
        if (error) {
            console.log("Error getting project members (banMember):", error.message);
            throw error;
        }
        const username = await getUsernameByID(userID);
        let bannedObject = {
            id: userID,
            username: username,
            createdAt: new Date().toISOString(),
        };
        let bannedUsers = data.bannedUsers || [];
        bannedUsers.push(bannedObject);
        await supabase.from("projects").update({ bannedUsers: bannedUsers }).eq("name", prjName);
        console.log("Member banned successfully");
        return true;
    } catch (error) {
        console.log("Error getting project members (banMember):", error.message);
        return false;
    }
}
