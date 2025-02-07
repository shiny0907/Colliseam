import { Metadata } from "next";
import ProjectLeftPanel from "@/app/(main)/project/[projectname]/[tabname]/components/ProjectLeftPanel";

export const metadata: Metadata = {
  title: "Colliseam | Your Project",
  description:
    "Colliseam - On this page, you can view and manage your project. You can add, edit, and delete files, as well as view and edit project settings. This page is where you can see the progress of your project and where you can collaborate with other developers.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full overflow-hidden">
      <div className="top-0">
        <ProjectLeftPanel />
      </div>
      <div className="flex-grow">{children}</div>
    </div>
  );
}
