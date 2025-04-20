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

export async function getProjects( userId: string ) {
  try {
    const supabase = await createClient();
    const { data: projects, error: projectsError } = await supabase
      .from("projects")
      .select("*")
      .eq("owner", userId);
    if (projectsError) throw projectsError;
    return projects;
  } catch (error) {
    console.log(error);
  }
}

export async function getProjectID( name: string ) {
  try {
    const supabase = await createClient();
    const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("name", name)
    .single();  
    if (projectError) throw projectError;
    return { projectID: project.id};
  } catch (error) {
    console.log(error);
  }
}

export async function recommendColliseamProjects(userId: string) {
  try {
    const supabase = await createClient();
    const { data: projects, error: projectsError } = await supabase
      .from("projects")
      .select("*")
      .eq("owner", userId);
    if (projectsError) throw projectsError;
    return projects;
  } catch (error) {
    console.log(error);
  }
}