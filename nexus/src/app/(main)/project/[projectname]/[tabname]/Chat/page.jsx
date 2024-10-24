"use client";

import ProjectChat from "@/app/(main)/project/[projectname]/[tabname]/internal/projectChat";
import { usePathname } from "next/navigation";
export default function ProjectChatPage() {
  let pathname = usePathname();
  let projectName = pathname.split("/")[2];
  return <ProjectChat prjName={projectName} />;
}
