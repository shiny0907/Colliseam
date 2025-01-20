"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { createClient } from "@/utils/supabase/client";
import { useParams } from "next/navigation";

interface ProjectMember {
  user_id: string;
  role: string;
  project_name: string;
}

interface Project {
  id: number;
  name: string;
  description: string;
  owner: string;
  created_at: string;
  tags: string[];
  budget: string;
  thumbnail_url?: string;
  profiles?: {
    username: string;
    avatar_url?: string;
  };
}

interface ProjectContextType {
  project: Project | null;
  members: ProjectMember[];
  isLoading: boolean;
  error: string | null;
  refreshProject: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export function ProjectProvider({ children }: { children: ReactNode }) {
  const params = useParams();
  const projectName = params?.projectname as string;
  console.log("Project name:", projectName);

  const [project, setProject] = useState<Project | null>(null);
  const [members, setMembers] = useState<ProjectMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProjectData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Fetch project details
      const supabase = createClient();
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select(
          `
          *,
          profiles:owner (
            username,
            avatar_url
          )
        `,
        )
        .eq("name", projectName)
        .single();

      if (projectError) throw projectError;

      // Fetch project members
      const { data: membersData, error: membersError } = await supabase.from("project_members").select("*").eq("project_name", projectName);

      if (membersError) throw membersError;

      // @ts-expect-error
      setProject(projectData);

      // @ts-expect-error
      setMembers(membersData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred while fetching project data");
      console.error("Error fetching project data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (projectName) {
      fetchProjectData();
    }
  }, [projectName]);

  const value = {
    project,
    members,
    isLoading,
    error,
    refreshProject: fetchProjectData,
  };

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error("useProject must be used within a ProjectProvider");
  }
  return context;
}
