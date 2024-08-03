import ProjectItem from "./projectitem.jsx";
import { Tooltip } from "@nextui-org/react";
import Link from 'next/link';

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";


export default function LeftPnlProjects() {
  const supabase = createClient();

  const [signedIn, setSignedIn] = useState(false);
  const [projects, setProjects] = useState([]);

  const checkSignedIn = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (data?.user) {
        setSignedIn(true);
      } else {
        setSignedIn(false);
      }

      if (error) throw error;
    } catch (error) {
      console.error(error);
    }
  };

  const getProjects = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();
      const { data: projectData, error: projectError } = await supabase.from("projects").select("name, avatar_url, id").eq("owner", data?.user.id);

      if (projectData) {
        setProjects(projectData || []);
        // console.log(projectData);
      }

      if (error) {
        throw error;
      }
      if (projectError) {
        throw projectError;
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    checkSignedIn();
    if (signedIn === true) {
      getProjects();
    }
  }, [signedIn]);

  const svgRef = useRef(null);

  return (
    <div className="mt-4 flex flex-col gap-2 border-t border-t-blackLight px-2.5 pt-4">
      <Tooltip
        offset={25}
        placement="right"
        showArrow={true}
        classNames={{
          base: [
            // arrow styles
            "Tooltip before:border before:border-blackLight before:bg-black before:z-[99]",
          ],
          content: ["py-2 px-4 bg-black shadow-xl", "rounded-lg border border-blackLight p-2.5 text-sm font-semibold text-white"],
        }}
        content={"Create Project"}
      >
        <Link href="/projects/create" className="group my-2 rounded-full border border-white/50 p-2.5 text-white hover:bg-white hover:stroke-black">
          <svg
            className="stroke-white group-hover:stroke-black"
            ref={svgRef}
            width="35"
            height="35"
            viewBox="0 0 35 35"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </Link>
      </Tooltip>

      {projects.slice(0, 3).map((prj) => (
        <ProjectItem key={prj.id} name={prj.name} title={prj.name} image={prj.avatar_url} />
      ))}
      {projects.length === 0 && <h1 className="w-min text-sm">No projects to show</h1>}
    </div>
  );
}
