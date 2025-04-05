import { Suspense } from "react";
import HomeDashboardSkeleton from "@/app/ui/skeleton/HomeDashboardSkeleton";
import { createClient } from "@/utils/supabase/server";
import ActivitySideNav from "@/app/(main)/home/components/ActivitySideNav";
import { IoIosSearch } from "react-icons/io";

import Link from "next/link";
import Image from "next/image";

import TaskTable from "@/app/(main)/project/components/TaskTable";

import { RecentPosts } from "@/app/ui/standards/Cards";

export const dynamic = "force-dynamic";

export default async function HomeDashboard() {
  const supabase = await createClient();
  let projects: any[] = [];
  const {
    data: { user },
  } = await supabase.auth.getUser();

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
              {projects?.map((project) => <ProjectCard key={project.id} project={project} />)}
            </div>
          </DivTemplate>

          <DivTemplate>
            <div className="flex w-full items-end space-x-2">
              <h1 className="text-2xl font-bold text-white">Your Tasks</h1>
              <p className="text-medium font-medium text-white/75">5</p>
            </div>
            <TaskTable />
          </DivTemplate>

          <DivTemplate>
            <div>
              <h1 className="text-2xl font-bold text-white">Recent Posts</h1>
            </div>
            <div className="grid grid-flow-row grid-cols-2 gap-4 md:grid-cols-4">
              {/* {projects?.map((project) => <RecentPosts key={project.id} username={project.owner} avatar_url={project.avatar_url} date={project.created_at} tags={project.tags} type={project.type} content={project.content} upvotes={project.upvotes} numComments={project.numComments} />)} */}
            </div>
          </DivTemplate>
          <DivTemplate>
            <div>
              <h1 className="text-2xl font-bold text-white">Explore</h1>
            </div>
          </DivTemplate>
        </div>
        <ActivitySideNav />
      </div>
    </Suspense>
  );
}

function DivTemplate({ children }: { children: React.ReactNode }) {
  return <div className="flex w-full flex-col space-y-4 py-8">{children}</div>;
}

function ProjectCard({ project }: { project: any }) {
  return (
    <Link
      href={`/project/${project.name}`}
      key={project.id}
      className="w-max-[20rem] flex space-x-4 rounded-xl border border-blackLighter bg-[#151515] p-4 hover:bg-blackLight"
    >
      <Image
        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${project.name}/avatar.png`}
        alt={project.name}
        width={100}
        height={100}
        className="size-14 rounded-full"
      />
      <div>
        <h1 className="text-lg font-bold text-white">{project.name}</h1>
        <p className="text-sm font-semibold text-white/75">5 tasks</p>
      </div>
    </Link>
  );
}
