import { createClient } from "@/utils/supabase/server";
import ProjectsGrid from "@/app/(main)/projects/components/ProjectsGrid";

export default function ProjectsExplore() {
  try {
  } catch (error) {
    console.error(error);
  }

  return (
    <div className={`h-full `}>
      <ProjectsGrid />
    </div>
  );
}
