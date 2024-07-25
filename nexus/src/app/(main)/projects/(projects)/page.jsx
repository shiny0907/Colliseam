import { createClient } from "@/utils/supabase/server";
import ProjectsGrid from "@/app/(main)/projects/components/ProjectsGrid";
import availableTagsJson from "@/utils/data/availableTags.json";

export default async function Projects() {
  const supabase = createClient();
  let projects = [];
  try {
    const { data: projectsData, error: projectsError } = await supabase.from("projects").select("*");
    if (projectsError) throw projectsError;

    projects = projectsData;
    // console.log(projects);

    // console.log(projects);
  } catch (error) {
    console.error(error);
  }

  return (
    <div className={`h-full overflow-x-hidden`}>
      <ProjectsGrid projects={projects} availableTags={availableTagsJson.tags} />
    </div>
  );
}
