import { Metadata } from "next";
import ProjectMessages from "@/app/(main)/project/[projectname]/[tabname]/components/projectLeftPanel";

export const metadata: Metadata = {
  title: "Nexus | Dashboard",
  description:
    "A home for developers, market for recruiters. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex w-full h-full">
      <ProjectMessages />
      <div className="flex-grow">{children}</div>
    </div>
  );
}
