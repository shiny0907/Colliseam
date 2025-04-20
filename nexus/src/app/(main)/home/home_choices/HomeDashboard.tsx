import { Suspense } from "react";
import HomeDashboardSkeleton from "@/ui/skeleton/HomeDashboardSkeleton";
import { createClient } from "@/utils/supabase/server";
import { IoIosSearch } from "react-icons/io";

import TaskTable from "@/app/(main)/project/components/TaskTable";

import PostItem from "@/app/(main)/community/components/post/PostItem";
import { ProjectsCard, ProjectCardWTask } from "@/ui/standards/Cards";

import { getTasksByUserID, getProjectTasks } from "@/lib/api/kanban-direct";
import { getCustomFeed } from "@/lib/api/posts/feed";
import { getPersonalizedRecommendations } from "@/lib/api/user/user_metrics";

export const dynamic = "force-dynamic";

export default async function HomeDashboard() {
  const supabase = await createClient();
  let projects: any[] = [];
  let reommendedProjects: any[] = [];
  let projectsWTasks: { id: number; name: string; numTasks: number }[] = [];

  const {
    data: { user },
  } = await supabase.auth.getUser();

  reommendedProjects = await getPersonalizedRecommendations(user?.id!, "projects");

  const { data: profileData, error: profileError } = await supabase.from("profiles").select("*").eq("id", user?.id!).single();
  if (profileError) {
    console.log(profileError);
  }
  let currentDate = new Date();
  const { data: projectData, error: projectsError } = await supabase.from("projects").select("*").eq("owner", user?.id!);
  if (projectsError) {
    console.log(projectsError);
  }
  if (projectData && projectData.length > 0) {
    projects.push(...projectData);
  }

  const { data: memberOfProjectData, error: memberOfProjectError } = await supabase
    .from("project_members")
    .select("project_id, projects!project_members_project_id_fkey (id, name, avatar_url)")
    .eq("user_id", user?.id!);
  if (memberOfProjectError) {
    console.log("Error getting project data", memberOfProjectError);
  }
  console.log("Member of project data:", memberOfProjectData);

  if (memberOfProjectData && memberOfProjectData.length > 0) {
    // Extract projects from member data
    const memberProjects = memberOfProjectData.map((item) => item.projects);

    // Add member projects to the projects array, but avoid duplicates
    for (const memberProject of memberProjects) {
      // Skip if the project is null or undefined
      if (!memberProject) continue;

      // Check if this project already exists in the projects array
      const existingProjectIndex = projects.findIndex((p) => p.id === memberProject.id);

      // Only add the project if it doesn't already exist
      if (existingProjectIndex === -1) {
        projects.push(memberProject);
      }
    }
  }

  const { tasks, error } = await getTasksByUserID(user?.id!);
  console.log("Tasks from getTasksByUserID:", tasks);

  if (error) {
    console.error("Error getting tasks (HomeDashboard):", error);
  }

  for (const project of projects) {
    const { projectTasks, error: projectTasksError } = await getProjectTasks(project.id);
    if (projectTasksError) {
      console.error("Error getting project tasks (HomeDashboard):", projectTasksError);
    }
    if (projectTasks && projectTasks.length > 0) {
      projectsWTasks.push({
        id: project.id,
        name: project.name,
        numTasks: projectTasks.length,
      });
    }
  }

  const posts = await getCustomFeed(user?.id!, "posted", 10);

  return (
    <Suspense fallback={<HomeDashboardSkeleton />}>
      <div className="flex h-full w-full">
        <div className="w-full px-8">
          <div className="flex w-full items-center justify-between border-b border-blackLighter py-8 text-white">
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold">
                Welcome, <span className="bg-gradient-to-r from-[#4178E6] to-[#8FB4FF] bg-clip-text text-transparent">{profileData?.username}</span>
              </h1>
              <p className="text-medium font-semibold text-white/75">{currentDate.toDateString()}</p>
            </div>
            <nav className="flex w-3/5 items-center justify-between gap-5">
              <div className="flex flex-1 items-center gap-1.5 rounded-full bg-blackLight">
                <label className="cursor-pointer" htmlFor="searchInput">
                  <IoIosSearch className="ml-3 text-2xl text-white opacity-75" />
                </label>
                <input
                  id="searchInput"
                  placeholder="Search anything..."
                  type="text"
                  className="flex-1 border-none bg-transparent py-2 text-white outline-none"
                />
              </div>
            </nav>
            {/* <button className="rounded-full bg-primary px-4 py-2 font-bold text-white hover:bg-primaryHover">Join Project</button> */}
          </div>
          <DivTemplate>
            <div className="flex w-full items-center justify-between">
              <h1 className="text-2xl font-bold text-white">Projects</h1>
            </div>
            <div className="grid grid-flow-row grid-cols-2 gap-4 md:grid-cols-3">
              {projectsWTasks?.map((project) => <ProjectCardWTask key={project.id} name={project.name} numTasks={project.numTasks} />)}
            </div>
          </DivTemplate>

          <DivTemplate>
            <div className="flex w-full items-end space-x-2">
              <h1 className="text-2xl font-bold text-white">Your Tasks</h1>
              <p className="text-medium font-medium text-white/75">{tasks?.length || 0}</p>
            </div>
            <TaskTable tasks={tasks || []} />
          </DivTemplate>

          <DivTemplate>
            <div>
              <h1 className="text-2xl font-bold text-white">Recent Posts</h1>
            </div>
            <div className="flex w-full shrink-0 gap-4 overflow-x-auto">
              {posts.length > 0 && posts !== undefined ? (
                posts.map((post) => (
                  <div key={post.id} className="w-2/5">
                    <PostItem post={post} />
                  </div>
                ))
              ) : (
                <p className="text-medium font-medium text-white/75">No posts found</p>
              )}
            </div>
          </DivTemplate>
          <DivTemplate>
            <div>
              <h1 className="text-2xl font-bold text-white">Explore</h1>
            </div>
            <div className="grid grid-flow-row grid-cols-2 gap-4 md:grid-cols-3">
              {reommendedProjects?.map((project) => (
                <ProjectsCard
                  key={project.id}
                  name={project.name}
                  description={project.description}
                  isPrivate={project.is_private}
                  onGithub={project.on_github}
                />
              ))}
            </div>
          </DivTemplate>
        </div>
        {/* <ActivitySideNav /> */}
      </div>
    </Suspense>
  );
}

function DivTemplate({ children }: { children: React.ReactNode }) {
  return <div className="flex w-full flex-col space-y-4 py-8">{children}</div>;
}
