"use client";

import { createClient } from "@/utils/supabase/client";

import Dashboard from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectDashboard";
import ProjectAnnouncements from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectAnnouncements";
import ProjectFeed from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectFeed";
import ProjectChat from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectChat";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { getUserProjectTasks } from "@/lib/api/kanban-direct";
import { getProjectID } from "@/lib/api/projects";

export default function InternalPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const pathname = usePathname();
  const projectName = pathname.split("/")[2];
  const capitalTabname = pathname.split("/")[3].charAt(0).toUpperCase() + pathname.split("/")[3].slice(1);
  // let capitalTabname = params.tabname.charAt(0).toUpperCase() + params.tabname.slice(1);

  const specialTabs = ["Dashboard", "Announcement", "Feed", "Calendar", "Chat"];

  async function getTasks() {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { projectID } = (await getProjectID(projectName)) || { projectID: 0 };
    console.log("ProjectID", projectID);
    const { projectTasks, error } = await getUserProjectTasks(user?.id!, projectID);
    if (error) {
      console.error(error);
      throw error;
    }
    return projectTasks;
  }

  useEffect(() => {
    getTasks().then((tasks) => {
      setTasks(tasks);
    });
  }, []);

  useEffect(() => {
    console.log(tasks);
  }, [tasks]);

  return (
    <>
      {specialTabs.includes(capitalTabname) && specialTabs[0] === capitalTabname && <Dashboard tasks={tasks} />}
      {specialTabs.includes(capitalTabname) && specialTabs[1] === capitalTabname && <ProjectAnnouncements />}
      {specialTabs.includes(capitalTabname) && specialTabs[2] === capitalTabname && <ProjectFeed prjName={projectName} />}
      {specialTabs.includes(capitalTabname) && specialTabs[3] === capitalTabname && (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">{capitalTabname}</h1>
        </div>
      )}
      {specialTabs.includes(capitalTabname) && specialTabs[4] === capitalTabname && <ProjectChat prjName={projectName} />}
      {/* {!specialTabs.includes(capitalTabname) && (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl"></h1>
        </div>
      )} */}
    </>
  );
}
