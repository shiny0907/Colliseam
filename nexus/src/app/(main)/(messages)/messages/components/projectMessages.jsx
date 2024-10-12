'use client'
import Image from "next/image";
import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

import { FaArrowLeft } from "react-icons/fa6";

export default function ProjectMessages() {
  const supabase = createClient();

  let pathname = usePathname();
  console.log("Pathname: " + pathname);
  let projectName = pathname.split("/")[3];
  console.log("Project Name: " + projectName);

  const [projectInfo, setProjectInfo] = useState([]); 
  
  const getProjectInfo = async () => {
    const { data, error } = await supabase.from("projects").select("*").eq("name", projectName).single();
    if (error) {
      console.error(error);
      return;
    }
    console.log(data);
    setProjectInfo(data);
  }

  useEffect( () => {
    getProjectInfo();
  }, [])
  

  return (
        <nav className="sticky top-0 z-0 flex h-screen w-72 flex-shrink-0 flex-col border-r border-r-blackLight bg-black text-white">
          <div className="flex w-full flex-col text-white">
            <div className="px-4 flex space-x-4 w-full border-b border-white/10 py-5 items-center">
              <Image
                width={`80`}
                height={`80`}
                className="rounded-full border-4 border-black"
                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/projects/${projectInfo.name}/${projectInfo.avatar_url}`}
              />
              <p className="font-bold text-lg">{projectInfo?.name}</p>
              
            </div>
            <div className="px-4 flex items-center w-full">
              <button className="flex space-x-4 items-center justify-center border-2 border-white/30 px-3 w-full rounded-full">
                <FaArrowLeft className="text-white text-xl" />
                <h1 className="p4-3 py-2 text-sm font-bold">Back to Feed</h1>
              </button>
            </div>
            

            <div className="flex w-full p-5 px-8">
              <h1 className="text-xl font-bold">Home</h1>
              {/* Dropdown next to Home */}
              {/* <button className="ml-auto" onClick={onOpen}>
                <Image src={MessagePlus} width={23} height={23} alt="messageIcon" className="ml-auto" />
              </button> */}
            </div>

            <div className="flex flex-col px-5">
              {/* Filter Messages */}
              

              <div className="flex flex-col space-y-2">
                {/* Different tabs */}
                {["Home", "Messages", "Members", "Tasks", "Files"].map( (item, i) => (
                  <button key={item} className={`rounded-full px-4 py-2 text-sm text-white hover:bg-white/25 ${i === 0 ? `font-bold` : `font-medium`}`}>
                    {item}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </nav>
  );
}