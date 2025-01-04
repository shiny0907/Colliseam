"use server";
import { supabase } from "@/utils/supabase/superclient";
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

        await createProjectRequestNotification(projectID, user?.id);
        return true;
    } catch (error) {
        console.log("Error submitting questionaire:", error.message);
    }
}
