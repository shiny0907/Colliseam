import { createClient } from "@/utils/supabase/server";
import ProjectsGrid from "@/app/(main)/projects/components/ProjectsGrid";
import Tailwind from '../../../../public/images/tailwindcssv3.3.jpg'

export default function Projects() {
  try {
  } catch (error) {
    console.error(error);
  }

  const projects = [
    {
        name: "Nexus",
        owner: "dricc",
        description: "Lorem ipsum dolor sit amet consectetur. Amet blandit ultrices dapibus dignissim accumsan id.",
        numMembers: 100,
        userMembers: ["dricc", "shiny0907", "shxydx", "blackpanther"],
        tags: ["JavaScript", "React", "Open Source"],
        image: "https://tailwindcss.com/_next/static/media/card.bd99fd56.jpg",
        hot: true,
        forYou: false,
        frontend: false,
        backend: false,
        fullstack: false
    },
    {
        name: "For You Project",
        owner: "John Smith",
        description: "A project recommended specifically for you based on your interests.",
        numMembers: 4,
        userMembers: ["dricc", "shiny0907", "shxydx"],
        tags: ["Python", "Data Science", "Machine Learning"],
        image: "https://tailwindcss.com/_next/static/media/card.bd99fd56.jpg",
        hot: false,
        forYou: true,
        frontend: false,
        backend: false,
        fullstack: false
    },
    {
        name: "Frontend Project",
        owner: "Alice Johnson",
        description: "A project focused on frontend development with modern technologies.",
        numMembers: 6,
        userMembers: ["dricc", "shiny0907", "shxydx"],
        tags: ["HTML", "CSS", "JavaScript"],
        image: "https://tailwindcss.com/_next/static/media/card.bd99fd56.jpg",
        hot: false,
        forYou: false,
        frontend: true,
        backend: false,
        fullstack: false
    },
    {
        name: "Backend Project",
        owner: "Bob Brown",
        description: "A project focused on backend development using Node.js.",
        numMembers: 3,
        userMembers: ["dricc", "shiny0907", "shxydx"],
        tags: ["Node.js", "Express", "API"],
        image: "https://tailwindcss.com/_next/static/media/card.bd99fd56.jpg",
        hot: false,
        forYou: false,
        frontend: false,
        backend: true,
        fullstack: false
    },
    {
        name: "Fullstack Project",
        owner: "Charlie White",
        description: "A project that covers both frontend and backend development.",
        numMembers: 4,
        userMembers: ["dricc", "shiny0907", "shxydx"],
        tags: ["JavaScript", "React", "Node.js"],
        image: "https://tailwindcss.com/_next/static/media/card.bd99fd56.jpg",
        hot: false,
        forYou: false,
        frontend: false,
        backend: false,
        fullstack: true
    }
];




  return (
    <div className={`h-full `}>
      <ProjectsGrid projects={projects} />
    </div>
  );
}
