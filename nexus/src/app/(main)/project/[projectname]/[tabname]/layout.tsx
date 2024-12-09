import { Metadata } from "next";
import ProjectLeftPanel from "@/app/(main)/project/[projectname]/[tabname]/components/ProjectLeftPanel";

export const metadata: Metadata = {
  title: "Nexus | Project",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full w-full overflow-hidden">
      <ProjectLeftPanel />
      <div className="flex-grow">{children}</div>
    </div>
  );
}
