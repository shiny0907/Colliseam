'use client'

import ProjectCard from "./ProjectCard";
import styles from "@/app/ui/styles.module.css";
import { useState, useRef } from 'react';
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";

export default function ProjectsGrid({ projects }) {
  const [scrollPositions, setScrollPositions] = useState({
    hotProjects: 0,
    forYouProjects: 0,
    frontendProjects: 0,
    backendProjects: 0,
    fullstackProjects: 0,
  });

  const scrollRefs = {
    hotProjects: useRef(null),
    forYouProjects: useRef(null),
    frontendProjects: useRef(null),
    backendProjects: useRef(null),
    fullstackProjects: useRef(null),
  };

  const scrollLeft = (section) => {
    if (scrollRefs[section].current) {
      scrollRefs[section].current.scrollBy({
        left: -300, // Adjust scroll distance as needed
        behavior: 'smooth',
      });
    }
  };

  const scrollRight = (section) => {
    if (scrollRefs[section].current) {
      scrollRefs[section].current.scrollBy({
        left: 300, // Adjust scroll distance as needed
        behavior: 'smooth',
      });
    }
  };

  let hotProjects = projects.filter((project) => project.hot === true);
  let forYouProjects = projects.filter((project) => project.forYou === true);
  let frontendProjects = projects.filter((project) => project.frontend === true);
  let backendProjects = projects.filter((project) => project.backend === true);
  let fullstackProjects = projects.filter((project) => project.fullstack === true);

  return (
    <div className="text-white grid grid-cols-1 grid-flow-row gap-y-6 p-12">
      <section className="hot-projects flex flex-col space-y-4 w-[60rem]">
        <div className="flex w-full items-center">
          <h1 className="text-2xl font-bold w-full">Hot Projects</h1>
          <div className="w-full flex space-x-6 items-center">
            <div className="w-max ml-auto rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollLeft('hotProjects')}>
              <FaArrowLeft className="text-xl" />
            </div>
            <div className="w-maxa rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollRight('hotProjects')}>
              <FaArrowRight className="text-xl" />
            </div>
          </div>
        </div>
        
        <div className={`flex space-x-3 overflow-x-auto ${styles.scroll}`} ref={scrollRefs.hotProjects}>
          {hotProjects.map((project, index) => (
            <ProjectCard
              key={index}
              name={project.name}
              owner={project.owner}
              description={project.description}
              numMembers={project.numMembers}
              userMembers={project.userMembers}
              tags={project.tags}
              image={project.image}
              budget={project.budget || '0.00'}
            />
          ))}
        </div>
      </section>

      <section className="foryou-projects flex flex-col space-y-4 w-[60rem]">
        <div className="flex w-full items-center">
          <h1 className="text-2xl font-bold w-full">For You Projects</h1>
          <div className="w-full flex space-x-6 items-center">
            <div className="w-max ml-auto rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollLeft('forYouProjects')}>
              <FaArrowLeft className="text-xl" />
            </div>
            <div className="w-max rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollRight('forYouProjects')}>
              <FaArrowRight className="text-xl" />
            </div>
          </div>
        </div>
        
        <div className={`flex space-x-2 overflow-x-auto ${styles.scroll}`} ref={scrollRefs.forYouProjects}>
          {forYouProjects.map((project, index) => (
            <ProjectCard
              key={index}
              name={project.name}
              owner={project.owner}
              description={project.description}
              numMembers={project.numMembers}
              userMembers={project.userMembers}
              tags={project.tags}
              image={project.image}
            />
          ))}
        </div>
      </section>

      <section className="frontend-projects flex flex-col space-y-4 w-[60rem]">
      <div className="flex w-full items-center">
        <h1 className="text-2xl font-bold w-full">Frontend Projects</h1>
        <div className="w-full flex space-x-6 items-center">
          <div className="w-max ml-auto rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollLeft('frontendProjects')}>
            <FaArrowLeft className="text-xl" />
          </div>
          <div className="w-max rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollRight('frontendProjects')}>
            <FaArrowRight className="text-xl" />
          </div>
        </div>      
      </div>
        
        <div className={`flex space-x-2 overflow-x-auto ${styles.scroll}`} ref={scrollRefs.frontendProjects}>
          {frontendProjects.map((project, index) => (
            <ProjectCard
              key={index}
              name={project.name}
              owner={project.owner}
              description={project.description}
              numMembers={project.numMembers}
              userMembers={project.userMembers}
              tags={project.tags}
              image={project.image}
            />
          ))}
        </div>
      </section>

      <section className="backend-projects flex flex-col space-y-4 w-[60rem]">
      <div className="flex w-full items-center">
        <h1 className="text-2xl font-bold w-full">Backend Projects</h1>
        <div className="w-full flex space-x-6 items-center">
          <div className="w-max ml-auto rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollLeft('backendProjects')}>
            <FaArrowLeft className="text-xl" />
          </div>
          <div className="w-max rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollRight('backendProjects')}>
            <FaArrowRight className="text-xl" />
          </div>
        </div>
      </div>
        
        <div className={`flex space-x-2 overflow-x-auto ${styles.scroll}`} ref={scrollRefs.backendProjects}>
          {backendProjects.map((project, index) => (
            <ProjectCard
              key={index}
              name={project.name}
              owner={project.owner}
              description={project.description}
              numMembers={project.numMembers}
              userMembers={project.userMembers}
              tags={project.tags}
              image={project.image}
            />
          ))}
        </div>
      </section>

      <section className="fullstack-projects flex flex-col space-y-4 w-[60rem]">
      <div className="flex w-full items-center">
        <h1 className="text-2xl font-bold w-full ">Fullstack Projects</h1>
        <div className="w-full flex space-x-6 items-center">
          <div className="w-max ml-auto rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollLeft('fullstackProjects')}>
            <FaArrowLeft className="text-xl" />
          </div>
          <div className="w-max rounded-full p-2 border-white border-2 cursor-pointer" onClick={() => scrollRight('fullstackProjects')}>
            <FaArrowRight className="text-xl" />
          </div>
        </div>
      </div>
        
        <div className={`flex space-x-2 overflow-x-auto ${styles.scroll}`} ref={scrollRefs.fullstackProjects}>
          {fullstackProjects.map((project, index) => (
            <ProjectCard
              key={index}
              name={project.name}
              owner={project.owner}
              description={project.description}
              numMembers={project.numMembers}
              userMembers={project.userMembers}
              tags={project.tags}
              image={project.image}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
