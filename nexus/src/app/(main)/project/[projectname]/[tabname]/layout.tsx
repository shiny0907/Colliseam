import type { Metadata } from "next";
import { Suspense } from "react";
import ProjectLeftPanel from "@/app/(main)/project/[projectname]/[tabname]/components/ProjectLeftPanel";
import WorkspaceShell from "@/app/(main)/project/[projectname]/[tabname]/components/WorkspaceShell";

type Props = { children: React.ReactNode; params: Promise<{ projectname: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = decodeURIComponent((await params).projectname);
  return { title: `Colliseam | ${name}`, description: `${name}'s workspace on Colliseam: channels, tasks, notes and the team.` };
}

export default async function Layout({ children, params }: Props) {
  const name = decodeURIComponent((await params).projectname);
  return (
    <Suspense>
      <WorkspaceShell project={name} sidebar={<ProjectLeftPanel />}>
        {children}
      </WorkspaceShell>
    </Suspense>
  );
}
