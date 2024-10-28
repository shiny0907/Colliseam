"use client";

import ProjectCard from "./ProjectCard";
import styles from "@/app/ui/styles.module.css";
import { useRef, useState } from "react";

export default function ProjectsGrid({ projects, availableTags }) {
  const scrollRefs = useRef({});
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e, tag) => {
    setIsDragging(true);
    setStartX(e.pageX - scrollRefs.current[tag].offsetLeft);
    setScrollLeft(scrollRefs.current[tag].scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e, tag) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - scrollRefs.current[tag].offsetLeft;
    const walk = (x - startX) * 2; // Adjust the scroll speed
    scrollRefs.current[tag].scrollLeft = scrollLeft - walk;
  };

  const scrollProjectsLeft = (tag) => {
    if (scrollRefs.current[tag]) {
      scrollRefs.current[tag].scrollBy({
        left: -300, // Adjust scroll distance as needed
        behavior: "smooth",
      });
    }
  };

  const scrollProjectsRight = (tag) => {
    if (scrollRefs.current[tag]) {
      scrollRefs.current[tag].scrollBy({
        left: 300, // Adjust scroll distance as needed
        behavior: "smooth",
      });
    }
  };

  const filteredProjectsByTag = availableTags.reduce((acc, tag) => {
    const filteredProjects = projects.filter((project) => project.tags.includes(tag));
    if (filteredProjects.length >= 3) {
      acc[tag] = filteredProjects;
    }
    return acc;
  }, {});

  const tagsWithProjects = Object.keys(filteredProjectsByTag);

  return (
    <div className="flex flex-col gap-6 px-12 py-5 text-white">
      {tagsWithProjects.map((tag) => (
        <section key={tag} className={`${tag}-projects flex flex-col gap-4`}>
          <h1 className="w-full text-3xl font-bold capitalize">{tag} Projects</h1>

          <div class="grid w-full grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-4 2xl:gap-5 3xl:grid-cols-5">
            {filteredProjectsByTag[tag].map((project) => (
              <ProjectCard
                key={project.id}
                name={project.name}
                owner={project.owner}
                description={project.description}
                numMembers={project.list_members.length}
                userMembers={project.list_members}
                tags={project.tags}
                budget={project.budget || "0.00"}
                createdAt={project.created_at}
                thumbnail_url={project.thumbnail_url}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
