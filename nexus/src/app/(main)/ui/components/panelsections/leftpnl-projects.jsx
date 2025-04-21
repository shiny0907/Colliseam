"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import ProjectItem from "./projectitem.jsx";
import { Tooltip } from "@heroui/react";
import { usePathname } from "next/navigation.js";
import { Reorder } from "framer-motion";

export default function LeftPnlProjects() {
  const supabase = createClient();
  const [projects, setProjects] = useState([]);
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  // Add function to handle project ordering
  const getOrderedProjects = (projectData) => {
    try {
      // Get saved order from localStorage
      const savedOrder = JSON.parse(localStorage.getItem('projectOrder') || '[]');
      
      if (savedOrder.length > 0) {
        // Sort projects based on saved order
        return projectData.sort((a, b) => {
          const indexA = savedOrder.indexOf(a.id);
          const indexB = savedOrder.indexOf(b.id);
          return indexA - indexB;
        });
      }
      return projectData;
    } catch (error) {
      console.error('Error reading saved order:', error);
      return projectData;
    }
  };

  const checkSignedIn = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();

      if (data?.user) {
        getProjects(data.user.id);
      }

      if (error) throw error;
    } catch (error) {
      console.error(error);
    }
  };

  // Modify getProjects function
  const getProjects = async (userId) => {
    try {
      const { data: projectData, error: projectError } = await supabase
        .from("project_members")
        .select("project_id, projects!project_members_project_id_fkey (id, name, avatar_url)")
        .eq("user_id", userId);

      if (projectError) throw projectError;

      let projects = projectData.map((prj) => prj.projects);
      // Apply saved ordering
      projects = getOrderedProjects(projects);
      setProjects(projects || []);
    } catch (error) {
      console.error("Error fetching projects:", error.message);
    }
  };

  const handleReorder = (newOrder) => {
    // Save the new projects order
    setProjects(newOrder);
    
    // Save to localStorage
    const orderIds = newOrder.map(project => project.id);
    localStorage.setItem('projectOrder', JSON.stringify(orderIds));
  };

  const handleDragStart = () => {
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    // Use setTimeout to ensure the click handler doesn't fire
    setTimeout(() => {
      setIsDragging(false);
    }, 0);
  };

  const handleClick = (e, prj) => {
    if (isDragging) {
      e.preventDefault();
      return;
    }
    // Navigate to project
    router.push(`/projects/${prj.name}`);
  };

  useEffect(() => {
    checkSignedIn();
  }, []);

  const pathname = usePathname();

  return (
    <section ref={containerRef} className="mt-5 flex flex-col gap-2 border-t border-t-blackLighter px-2.5 pt-3">
      <Reorder.Group axis="y" onReorder={handleReorder} values={projects} className="flex flex-col gap-3">
        {projects.map((prj) => {
          const isActive = pathname.includes(prj.name);

          return (
            <Reorder.Item
              key={prj.id}
              value={prj}
              dragConstraints={containerRef} // Constrain dragging to the parent
              dragElastic={0.1} // Adds slight "bounce" effect for smoother dragging
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            >
              <Tooltip
                offset={25}
                placement="right"
                showArrow={true}
                classNames={{
                  base: ["Tooltip before:border before:border-blackLighter before:bg-black before:z-[99]"],
                  content: ["py-2 px-4 bg-black shadow-xl", "rounded-lg border border-blackLighter p-2.5 text-sm font-semibold text-white"],
                }}
                content={prj.name}
              >
                <div 
                  className="group relative"
                  onClick={(e) => handleClick(e, prj)}
                >
                  <div
                    className={`${
                      isActive ? "h-[70%] scale-100 bg-primary" : "bg-white"
                    } absolute -left-[17px] top-1/2 h-3 w-[6px] origin-left -translate-y-1/2 scale-0 rounded-r-full duration-100 group-hover:scale-100 group-hover:scale-x-100`}
                  ></div>
                  <ProjectItem name={prj.name} title={prj.name} image={prj.avatar_url} />
                </div>
              </Tooltip>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>

      {/* <Tooltip
        offset={25}
        placement="right"
        showArrow={true}
        classNames={{
          base: ["Tooltip before:border before:border-blackLight before:bg-black before:z-[99]"],
          content: ["py-2 px-4 bg-black shadow-xl", "rounded-lg border border-blackLight p-2.5 text-sm font-semibold text-white"],
        }}
        content={"Create Project"}
      >
        <Link href="/projects/create" className="group my-2 rounded-full border border-white/50 p-2.5 text-white hover:bg-white hover:stroke-black">
          <svg
            className="stroke-white group-hover:stroke-black"
            width="29"
            height="29"
            viewBox="0 0 35 35"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17.5 7L17.5 28M28 17.5L7 17.5" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
        </Link>
      </Tooltip> */}
    </section>
  );
}
