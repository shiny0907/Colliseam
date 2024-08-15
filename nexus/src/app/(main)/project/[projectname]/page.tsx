import { createClient } from '@/utils/supabase/server'
import Link from 'next/link'
import Panel1 from "@/app/(main)/project/components/Panel1";
import Panel2 from "@/app/(main)/project/components/Panel2";

export default async function ProjectPage({ params }: { params: any }) {
  const supabase = createClient()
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
        <div className={`flex w-full items-center justify-center`}>
          <Panel1 prjName={params.projectname} />
          <Panel2 prjName={params.projectname} />
        </div>
      )}

      {projectExists === false && (
        <div className='w-full flex flex-col items-center justify-center p-5'>
          <div className='w-4/6 flex flex-col items-center text-center'>
            <h1 className='text-white text-xl font-bold'>The Project you were looking for: <span className='text-red-600'>{params.projectname}</span>, was not found.</h1>
            <p className='text-white'>
              Please visit <Link href='/explore' className='underline'>Explore</Link> to search for any related projects, or use the 
              search  function to search for the project.<br/>
              Or you can <Link href='/projects/create' className='underline'>Create a Project</Link>!
            </p>            
          </div>
        </div>
      )}
    </>
  );
}
