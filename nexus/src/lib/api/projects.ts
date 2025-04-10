"use server"
import { createClient } from "@/utils/supabase/server"
export async function getProjectInfo(projectID: number) {
  try {
    const supabase = await createClient();
    const { data: project, error: projectError } = await supabase
    .from("projects")
    .select()
    .eq("id", projectID)
    .single();
    if (projectError) throw projectError;
    return project;
  } catch (error) {
    console.log(error);
  }
}