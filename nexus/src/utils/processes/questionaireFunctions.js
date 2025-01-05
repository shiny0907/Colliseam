"use server";
import { supabase } from "@/utils/supabase/superclient";
import { createClient } from "@/utils/supabase/server";
import { createProjectRequestNotification } from "./notificationFunctions";

export async function submitQuestionaire(projectID, prjName, responses) {
    try {
        const { data, error: error2 } = await supabase.from("project_questionaire").select("responses").eq("project_name", prjName).single();

        if (error2) {
            console.log("Error finding if user submitted questionaire:", error2.message);
            throw error2;
        }
        let currentResponses = data.responses;
        responses = { ...currentResponses, ...responses };

        const { error } = await supabase
            .from("project_questionaire")
            .update({
                responses: responses,
            })
            .eq("project_name", prjName);

        if (error) {
            console.log("Error submitting questionaire:", error.message);
            throw error;
        }
        console.log("Questionare has been submitted");

        const {
            data: { user },
            error: error4,
        } = await supabase.auth.getUser();
        if (error4) {
            console.log("Error getting user:", error4.message);
            throw error4;
        }
        await updateUserQuestionaireStatus(prjName, true, true);
        await createProjectRequestNotification(projectID, user?.id);
        return true;
    } catch (error) {
        console.log("Error submitting questionaire:", error.message);
    }
}

export async function updateUserQuestionaireStatus(prjName, choice = true, pending = false) {
    // choice is true for accepted, false for rejected
    try {
        const supabase2 = createClient();
        const {
            data: { user },
            error: userError,
        } = await supabase2.auth.getUser();
        if (userError) throw userError;
        const { data, error } = await supabase2.from("project_questionaire").select("statuses").eq("project_name", prjName).single();

        if (error) {
            console.log("Error finding if user submitted questionaire:", error.message);
            throw error;
        }

        let currentStatuses = data.statuses;
        const chosenStatus = choice === true && pending === true ? "pending" : choice === true && pending === false ? "accepted" : "rejected";
        const statusObject = {
            [user.id]: {
                status: chosenStatus,
                addedAt: new Date().toISOString(),
            },
        };
        currentStatuses = { ...currentStatuses, ...statusObject };

        const { error: error2 } = await supabase
            .from("project_questionaire")
            .update({
                statuses: currentStatuses,
            })
            .eq("project_name", prjName);

        if (error2) {
            console.log("Error updating questionaire status:", error2.message);
            throw error2;
        }
    } catch (error) {
        console.log("Error updating questionaire status:", error.message);
    }
}
