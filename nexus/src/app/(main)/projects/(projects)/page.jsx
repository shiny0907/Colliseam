import { createClient } from "@/utils/supabase/server";
import ProjectsGrid from "@/app/(main)/projects/components/ProjectsGrid";

export default async function Projects() {
  const supabase = createClient();
  let projects = [];
  try {
    const { data: projectsData, error: projectsError } = await supabase.from("projects").select("*");
    if (projectsError) throw projectsError;

    projects = projectsData;


  } catch (error) {
    console.error(error);
  }

  const projectss = [
    {
        name: "Nexus",
        owner: "dricc",
        description: "Lorem ipsum dolor sit amet consectetur. Amet blandit ultrices dapibus dignissim accumsan id.",
        numMembers: 100,
        userMembers: ["dricc", "shiny0907", "shxydx", "blackpantherxz"],
        tags: ["JavaScript", "React", "Open Source", "NextJS", "Nexus"],
        image: "https://tailwindcss.com/_next/static/media/card.bd99fd56.jpg",
        budget: "250",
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
        budget: "200",
        hot: true,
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
        budget: "150",
        hot: true,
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
        budget: "100",
        hot: true,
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
        budget: "50",
        hot: true,
        forYou: false,
        frontend: false,
        backend: false,
        fullstack: true
    }
];




  return (
    <div className={`h-full overflow-x-hidden `}>
      <ProjectsGrid projects={projectss} />
    </div>
  );
}
