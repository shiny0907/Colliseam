"use client";

import Dashboard from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectDashboard";
import ProjectAnnouncements from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectAnnouncements";
import ProjectFeed from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectFeed";
import ProjectChat from "@/app/(main)/project/[projectname]/[tabname]/internal/ProjectChat";

import { usePathname } from "next/navigation";

export default function InternalPage() {
  const pathname = usePathname();
  const projectName = pathname.split("/")[2];
  const capitalTabname = pathname.split("/")[3].charAt(0).toUpperCase() + pathname.split("/")[3].slice(1);
  // let capitalTabname = params.tabname.charAt(0).toUpperCase() + params.tabname.slice(1);

  const specialTabs = ["Dashboard", "Announcement", "Feed", "Calendar", "Chat"];

  return (
    <>
      {specialTabs.includes(capitalTabname) && specialTabs[0] === capitalTabname && <Dashboard />}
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
