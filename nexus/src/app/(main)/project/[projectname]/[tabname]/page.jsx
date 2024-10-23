'use client'
import { usePathname } from "next/navigation";
import Dashboard from "@/app/(main)/project/[projectname]/[tabname]/internal/projectDashboard";
import ProjectAnnouncements from '@/app/(main)/project/[projectname]/[tabname]/internal/projectAnnouncements';
import PersonalizedFeed from "@/app/(main)/(explore)/components/personalizedFeed";
import ProjectFeed from '@/app/(main)/project/[projectname]/[tabname]/internal/projectFeed'
export default function InternalPage({ params }) {
  let pathname = usePathname();
  let projectName = pathname.split("/")[2];
  // console.log("Project Name: " + projectName);
  let capitalTabname = params.tabname.charAt(0).toUpperCase() + params.tabname.slice(1);

  const specialTabs = ["Dashboard", "Announcement", "Feed", "Calendar"];

  return (
    <>
      {!specialTabs.includes(capitalTabname) && (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">Wrong Route</h1>
        </div>
      )}
      {specialTabs.includes(capitalTabname) && specialTabs[0] === capitalTabname && <Dashboard />}
      {specialTabs.includes(capitalTabname) && specialTabs[1] === capitalTabname && <ProjectAnnouncements />}
      {specialTabs.includes(capitalTabname) && specialTabs[2] === capitalTabname && (
        <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <h1 className="text-2xl">{capitalTabname}</h1>
        </div>
      )}
      {specialTabs.includes(capitalTabname) && specialTabs[3] === capitalTabname && (
        // <div className="flex w-full items-center space-x-4 p-5 font-bold text-white">
          <ProjectFeed />
        // </div>
      )}
    </>
  );
}
