"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";

import ProjectItem from "./projectitem.jsx";
import { Tooltip } from "@nextui-org/react";
import { usePathname } from "next/navigation.js";

export default function LeftPnlProjects() {
  const supabase = createClient();
  const [signedIn, setSignedIn] = useState(false);
  const [projects, setProjects] = useState([]);

  const checkSignedIn = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (data?.user) {
        setSignedIn(true);
        getProjects(data.user.id);
      } else {
        setSignedIn(false);
      }

      if (error) throw error;
    } catch (error) {
      console.error(error);
    }
  };

  const getProjects = async (userId) => {
    try {
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("name, avatar_url, id")
        .or(`owner.eq.${userId},list_members.cs.{${userId}}`);

      if (projectError) {
        console.error("Error fetching projects:", projectError);
      }

      if (projectError) {
        console.log("Error fetching projects: ", projectError.message);
      }

      if (projectData) {
        setProjects(projectData || []);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    checkSignedIn();
  }, []);

  const svgRef = useRef(null);

  const pathname = usePathname();

  return (
    <div className="mt-5 flex flex-col gap-2 border-t border-t-blackLight px-2.5 pt-3">
      {projects.map((prj) => {
        const isActive = pathname === `/project/${prj.name}`;

        return (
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
            content={prj.name}
            key={prj.id}
          >
            <div className="group relative w-12">
              <div
                className={`${isActive ? "h-[70%] scale-x-100 bg-primary" : "bg-white"} absolute -left-[17px] top-1/2 h-3 w-[6px] origin-left -translate-y-1/2 scale-x-0 rounded-r-full duration-100 group-hover:scale-100 group-hover:scale-x-100`}
              ></div>
              <ProjectItem name={prj.name} title={prj.name} image={prj.avatar_url} />
            </div>
          </Tooltip>
        );
      })}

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
            width="29"
            height="29"
            viewBox="0 0 35 35"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </Link>
      </Tooltip>
    </div>
  );
}
