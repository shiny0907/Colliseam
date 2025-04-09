import { create } from "zustand";
import { createClient } from "@/utils/supabase/client";
import { Json } from "@/lib/types/supabase";

interface ProjectMember {
  user_id: string;
  role: string;
  project_name: string;
}

interface Project {
  id: number;
  name: string;
  description: string | null;
  owner: string;
  created_at: string;
  tags: string[];
  budget: number | null;
  thumbnail_url?: string | null;
  bannedUsers?: Json;
  looking_for?: Json[] | null;
  profiles?: {
    username: string;
    avatar_url?: string | null;
  };
}

interface ProjectState {
  project: Project | null;
  members: ProjectMember[];
  isLoading: boolean;
  error: string | null;
  projectName: string | null;
  setProjectName: (name: string) => void;
  fetchProjectData: () => Promise<void>;
  refreshProject: () => Promise<void>;
}

export const useProject = create<ProjectState>()((set, get) => ({
  project: null,
  members: [],
  isLoading: false,
  error: null,
  projectName: null,
  
  setProjectName: (name: string) => {
    set({ projectName: name });
    // Fetch project data when project name is set
    const { fetchProjectData } = get();
    fetchProjectData();
  },
  
  fetchProjectData: async () => {
    const { projectName } = get();
    
    if (!projectName) return;
    
    try {
      set({ isLoading: true, error: null });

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
      const { data: membersData, error: membersError } = await supabase
        .from("project_members")
        .select("*")
        .eq("project_name", projectName);

      if (membersError) throw membersError;

      // Update state with fetched data
      set({
        // Use type assertion with unknown to safely convert between types
        project: projectData as unknown as Project,
        members: membersData as ProjectMember[],
        isLoading: false
      });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : "An error occurred while fetching project data",
        isLoading: false
      });
      console.error("Error fetching project data:", err);
    }
  },
  
  // Alias for fetchProjectData for API compatibility with previous context
  refreshProject: async () => {
    const { fetchProjectData } = get();
    await fetchProjectData();
  }
}));
