import ProjectCard from "./ProjectCard";

export default function ProjectsGrid({ projects }) {
  return (
    <div className="grid w-full gap-8 px-12 pb-5 text-white md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {projects.map((project) => (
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
  );
}
