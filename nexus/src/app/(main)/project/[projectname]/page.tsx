import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import Panel1 from "@/app/(main)/project/components/Panel1";
import Panel2 from "@/app/(main)/project/components/Panel2";
import { Metadata, ResolvingMetadata } from "next";

type Props = {
  params: Promise<{ projectname: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

// export async function generateMetadata({ params }: { params: { projectname: string } }): Promise<Metadata> {
//   return {
//     title: `Colliseam | ${params.projectname}'s Project Page`,
//     description: `${params.projectname} is one of the many projects on Colliseam. Check out their project page to get more information on their project, and how you can get involved!`,
//   };
// }

export async function generateMetadata({ params }: { params: Promise<{ projectname: string }> }, parent: ResolvingMetadata): Promise<Metadata> {
  const { projectname } = await params;

  return {
    title: "Colliseam | " + projectname + "'s Project Page",
    description: `${projectname} is one of the many projects on Colliseam. Check out their project page to get more information on their project, and how you can get involved!`,
  };
}

export default async function ProjectPage({ params }: Props) {
  const supabase = await createClient();

  const { projectname } = await params;

  let projectExists = false;
  const comingSoon = false;

  const { data: projectsData, error } = await supabase.from("projects").select("*");

  if (projectsData !== null) {
    projectsData.map((project) => {
      if (project.name === projectname) {
        projectExists = true;
      }
    });
  }

  return (
    <>
      {projectExists && !comingSoon && (
        <div className={`flex w-full justify-center`}>
          <Panel1 prjName={projectname} />
          <Panel2 prjName={projectname} />
        </div>
      )}

      {projectExists === false && !comingSoon && (
        <div className="flex w-full flex-col items-center justify-center p-5">
          <div className="flex w-4/6 flex-col items-center text-center">
            <h1 className="text-3xl font-bold text-white">
              The Project you were looking for: <span className="text-primary">{projectname}</span>, was not found.
            </h1>
            <p className="text-lg font-semibold text-white/75">
              Please visit{" "}
              <Link href="/explore" className="text-primary">
                Explore
              </Link>{" "}
              to search for any related projects, or you can{" "}
              <Link href="/projects/create" className="text-primary">
                Create a Project
              </Link>
              !
            </p>
          </div>
        </div>
      )}

      {comingSoon && (
        <div className="flex w-full flex-col items-center justify-center p-5">
          <div className="flex w-4/6 flex-col items-center text-center">
            <h1 className="text-3xl font-bold text-white">Coming Soon</h1>
            <p className="text-lg font-semibold text-white/75">This project is currently in development and will be available soon.</p>
          </div>
        </div>
      )}
    </>
  );
}
