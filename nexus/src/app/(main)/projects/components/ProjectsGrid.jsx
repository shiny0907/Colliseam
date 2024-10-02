'use client'

import ProjectCard from "./ProjectCard";
import styles from "@/app/ui/styles.module.css";
import { useRef, useState } from 'react';
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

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
        behavior: 'smooth',
      });
    }
  };

  const scrollProjectsRight = (tag) => {
    if (scrollRefs.current[tag]) {
      scrollRefs.current[tag].scrollBy({
        left: 300, // Adjust scroll distance as needed
        behavior: 'smooth',
      });
    }
  };

  const filteredProjectsByTag = availableTags.reduce((acc, tag) => {
    const filteredProjects = projects.filter((project) => project.tags.includes(tag));
    if (filteredProjects.length >= 0) {
      acc[tag] = filteredProjects;
    }
    return acc;
  }, {});

  const tagsWithProjects = Object.keys(filteredProjectsByTag);

  return (
    <div className="text-white grid grid-cols-1 grid-flow-row gap-y-6 p-12">
      {tagsWithProjects.map((tag) => (
        <section key={tag} className={`${tag}-projects flex flex-col space-y-4 w-[60rem]`}>
          <div className="flex w-full items-center">
            <h1 className="text-2xl font-bold w-full capitalize">{tag} Projects</h1>
            <div className="w-full flex space-x-6 items-center">
              <div className="w-max ml-auto rounded-full p-2 bg-blackLight stroke-white hover:bg-white hover:text-black hover:stroke-black cursor-pointer duration-150" onClick={() => scrollProjectsLeft(tag)}>
                {/* <FaArrowLeft className="text-xl" /> */}
                <svg width="16" height="16" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="">
            <path d="M8.66667 16L2 9M2 9L8.66667 2M2 9H18" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
              </div>
              <div className="w-max rounded-full p-2 bg-blackLight stroke-white rotate-180 hover:bg-white hover:text-black hover:stroke-black cursor-pointer duration-150" onClick={() => scrollProjectsRight(tag)}>
                {/* <FaArrowRight className="text-xl" /> */}
                <svg width="16" height="16" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="">
            <path d="M8.66667 16L2 9M2 9L8.66667 2M2 9H18" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
              </div>
            </div>
          </div>

          <div 
            className={`flex space-x-5 overflow-x-hidden ${styles.projectsGrid}`} 
            ref={(el) => (scrollRefs.current[tag] = el)}
            onMouseDown={(e) => handleMouseDown(e, tag)}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={(e) => handleMouseMove(e, tag)}
            // style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          >
            {filteredProjectsByTag[tag].map((project) => (
              <ProjectCard
                key={project.id}
                name={project.name}
                owner={project.owner}
                description={project.description}
                numMembers={project.list_members.length}
                userMembers={project.list_members}
                tags={project.tags}
                budget={project.budget || '0.00'}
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
