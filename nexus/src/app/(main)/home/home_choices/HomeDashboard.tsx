import { Suspense } from "react";
import HomeDashboardSkeleton from "@/ui/skeleton/HomeDashboardSkeleton";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { Search } from "lucide-react";
import ActivitySideNav from "@/app/(main)/home/components/ActivitySideNav";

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

  const name = (profileData?.full_name || profileData?.username || "").split(" ")[0];
  const hour = currentDate.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const taskCounts = new Map(projectsWTasks.map((p) => [p.id, p.numTasks]));

  return (
    <Suspense fallback={<HomeDashboardSkeleton />}>
      <div className="flex min-h-full w-full">
        <div className="ds-page min-w-0">
          <header className="ds-page-header">
            <div className="flex flex-col gap-1">
              <h1 className="ds-display">
                {greeting}, <span className="ds-gradient-text">{name}</span>
              </h1>
              <p className="ds-meta">
                {currentDate.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                {tasks?.length ? ` · ${tasks.length} open ${tasks.length === 1 ? "task" : "tasks"}` : ""}
              </p>
            </div>
            <form action="/projects/quickfind" className="ds-search lg:max-w-sm">
              <Search size={18} strokeWidth={1.75} />
              <input name="q" placeholder="Search projects and people" aria-label="Search" />
            </form>
          </header>

          <section className="ds-section">
            <SectionTitle title="Your projects" count={projects.length} href="/projects/quickfind" link="Find more" />
            {projects.length ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {projects.map((project) => (
                  <ProjectCardWTask key={project.id} name={project.name} numTasks={taskCounts.get(project.id) || 0} />
                ))}
              </div>
            ) : (
              <div className="ds-empty">
                <p className="text-sm font-semibold text-white">No projects yet</p>
                <p className="text-sm text-white/60">Start one with the + button, or join one from Explore.</p>
              </div>
            )}
          </section>

          <section className="ds-section">
            <SectionTitle title="Your tasks" count={tasks?.length || 0} />
            <TaskTable tasks={tasks || []} />
          </section>

          <section className="ds-section">
            <SectionTitle title="Your recent posts" href="/community" link="Community" />
            {posts?.length ? (
              <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-1 md:-mx-8 md:px-8">
                {posts.map((post) => (
                  <div key={post.id} className="w-[85vw] max-w-[420px] shrink-0 snap-start">
                    <PostItem post={post} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="ds-empty">
                <p className="text-sm font-semibold text-white">No posts yet</p>
                <p className="text-sm text-white/60">Share what you are building in Community.</p>
              </div>
            )}
          </section>

          {reommendedProjects?.length > 0 && (
            <section className="ds-section">
              <SectionTitle title="Projects for you" href="/projects/quickfind" link="Explore" />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {reommendedProjects.map((project) => (
                  <ProjectsCard
                    key={project.id}
                    name={project.name}
                    description={project.description}
                    isPrivate={project.is_private}
                    onGithub={project.on_github}
                    tags={project.tags}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
        <ActivitySideNav tasks={tasks || []} />
      </div>
    </Suspense>
  );
}

function SectionTitle({ title, count, href, link }: { title: string; count?: number; href?: string; link?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <h2 className="ds-h2">
        {title}
        {count !== undefined && <span className="ml-2 text-base font-medium text-white/50">{count}</span>}
      </h2>
      {href && (
        <Link href={href} className="ds-link text-sm">
          {link}
        </Link>
      )}
    </div>
  );
}
