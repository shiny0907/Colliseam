"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import ProjectItem from "./projectitem.jsx";
import { Tooltip } from "@heroui/react";
import { usePathname } from "next/navigation";
import { tooltipClasses } from "../leftpanel";
import { Reorder } from "framer-motion";
import Link from "next/link";
import { Plus } from "lucide-react";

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
    // The project icon's own link does the navigating
  };

  useEffect(() => {
    checkSignedIn();
  }, []);

  const pathname = usePathname();

  return (
    <section ref={containerRef} className="mt-3 flex w-full flex-col items-center border-t border-blackLighter pt-3">
      <Reorder.Group axis="y" onReorder={handleReorder} values={projects} className="flex flex-col items-center gap-2">
        {projects.map((prj) => {
          const isActive = pathname.startsWith(`/project/${prj.name}`);
          return (
            <Reorder.Item
              key={prj.id}
              value={prj}
              dragConstraints={containerRef}
              dragElastic={0.1}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              className="relative"
            >
              <span
                className={`absolute -left-[14px] top-1/2 w-1 -translate-y-1/2 rounded-r-full bg-white transition-all ${isActive ? "h-6 bg-primary" : "h-0"}`}
              />
              <Tooltip content={prj.name} placement="right" offset={14} delay={150} closeDelay={0} classNames={tooltipClasses}>
                <div onClick={(e) => handleClick(e, prj)}>
                  <ProjectItem name={prj.name} image={prj.avatar_url} active={isActive} />
                </div>
              </Tooltip>
            </Reorder.Item>
          );
        })}
      </Reorder.Group>
      {/* start a new project: a square like the project icons, dashed because it is empty */}
      <Tooltip content="New project" placement="right" offset={14} delay={150} closeDelay={0} classNames={tooltipClasses}>
        <Link
          href="/projects/create"
          aria-label="New project"
          className={`flex size-11 items-center justify-center rounded-xl border border-dashed transition-colors ${
            pathname.startsWith("/projects/create") ? "border-primary bg-blackLight text-white" : "border-white/25 text-white/55 hover:border-white/50 hover:bg-blackLight hover:text-white"
          } ${projects.length ? "mt-2" : ""}`}
        >
          <Plus size={20} strokeWidth={2} />
        </Link>
      </Tooltip>
    </section>
  );
}
