import type { Metadata } from "next";
import ProjectPublic from "@/app/(main)/project/components/ProjectPublic";

type Props = { params: Promise<{ projectname: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const name = decodeURIComponent((await params).projectname);
  return {
    title: `Colliseam | ${name}`,
    description: `${name} is a project on Colliseam. See who is on the team, which roles are open and ask to join.`,
  };
}

// A project's public page. The workspace (channels, tasks, files) is at /project/<name>/<tab>.
export default async function ProjectPage({ params }: Props) {
  const name = decodeURIComponent((await params).projectname);
  return <ProjectPublic name={name} />;
}
