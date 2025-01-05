import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import Panel1 from "@/app/(main)/project/components/Panel1";
import Panel2 from "@/app/(main)/project/components/Panel2";
import { Metadata } from "next";

export const metadata: Metadata = {
    title: `Nexus | Project`,
    description: "One of the many projects on Nexus. Whether you're a beginner, or senior level developer, you can find your place here at Nexus.",
};

export default async function ProjectPage({ params }: { params: any }) {
    const supabase = createClient();
    let projectExists = false;
    const { data: projectsData, error } = await supabase.from("projects").select("*");

    if (projectsData !== null) {
        projectsData.map((project) => {
            if (project.name === params.projectname) {
                projectExists = true;
            }
        });
    }

    return (
        <>
            {projectExists && (
                <div className={`flex w-full justify-center`}>
                    <Panel1 prjName={params.projectname} />
                    <Panel2 prjName={params.projectname} />
                </div>
            )}

            {projectExists === false && (
                <div className="flex w-full flex-col items-center justify-center p-5">
                    <div className="flex w-4/6 flex-col items-center text-center">
                        <h1 className="text-3xl font-bold text-white">
                            The Project you were looking for: <span className="text-primary">{params.projectname}</span>, was not found.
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
        </>
    );
}
