import Link from 'next/link'

import ProjectItem from "./projectitem.jsx";
import { FaChevronDown } from "react-icons/fa";
import { useEffect, useState } from 'react';
import { createClient } from '@/utils/supabase/client';

export default function LeftPnlProjects() {

  const supabase = createClient();

  const [signedIn, setSignedIn] = useState(false);
  const [projects, setProjects] = useState([]);

  const checkSignedIn = async () => {
    try{
      const { data, error} = await supabase.auth.getUser();
  
      if(data?.user){
        setSignedIn(true);
      } else {
        setSignedIn(false);
      }    
      
      if(error) throw error;

    } catch(error){
      console.error(error);
    }
  }

  const getProjects = async () => {
    try{
      const { data, error } = await supabase.auth.getUser()
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .select('name, avatar_url, id')
        .eq('owner', data?.user.id )

      if(projectData){
        setProjects(projectData || []);
        // console.log(projectData);
      }

      if(error){
        throw error;
      }
      if(projectError){
        throw projectError;
      }

    } catch(error){
      console.error(error);
  }
}

  useEffect(() => {
    checkSignedIn();
    if(signedIn === true){
      getProjects();
    }
  }, [signedIn]);

  return (
    <div className="py-3">
      <h1 className="flex justify-between items-center font-bold border-y-[#222] border-t-[1px] px-2 py-5">
        Your Projects
        <FaChevronDown />
      </h1>

      <div className="flex flex-col gap-2">
        {projects.slice(0, 3).map((prj) => (
          <ProjectItem key={prj.id} name={prj.name} title={prj.name} image={prj.avatar_url} />
        ))}
        {projects.length === 0 && <h1 className="text-center text-base pb-4">No projects to show</h1>}
        <Link href={signedIn ? '/projects/create' : '/accounts/login'} className="flex items-center border-[#ffffff50] border-[1px] hover:bg-blackLight rounded-full duration-300 py-2.5">
          {/*  */}
          <div className="flex justify-center items-center flex-1">
            <h1 className="font-bold ">Create Project</h1>
          </div>
        </Link>
      </div>
    </div>
  );
}
