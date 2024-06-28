import ProjectCard from './ProjectCard';

export default function ProjectsGrid({ projects }) {
    let hotProjects = projects.filter(
        (project) => project.hot === true
    );

    let forYouProjects = projects.filter(
        (project) => project.forYou === true
    );

    let frontendProjects = projects.filter(
        (project) => project.frontend === true
    );

    let backendProjects = projects.filter(
        (project) => project.backend === true
    );

    let fullstackProjects = projects.filter(
        (project) => project.fullstack === true
    );

    //...other projects with unpopular tags
    //...other projects with unpopular tags

    return (
        <div className={`text-white grid grid-col-1 grid-flow-row gap-y-6`}>
            <section className="hot-projects grid grid-rows-1 grid-flow-col gap-x-4">
                <hl className="text-2xl font-bold">Hot Projects</hl>
                {hotProjects.map((project, index) => (
                    <ProjectCard 
                        key={index} 
                        name={project.name} 
                        owner={project.owner} 
                        description={project.description}
                        numMembers={project.numMembers}
                        nameMembers={project.nameMembers}
                        tags={project.tags}
                        image={project.image}
                    />
                ))}             
            </section>
            <section className="foryou-projects grid grid-rows-1 grid-flow-col gap-x-4">
                <hl className="text-2xl font-bold">For You Projects</hl>
                {forYouProjects.map((project, index) => (
                    <ProjectCard 
                        key={index} 
                        name={project.name} 
                        owner={project.owner} 
                        description={project.description}
                        numMembers={project.numMembers}
                        nameMembers={project.nameMembers}
                        tags={project.tags}
                        image={project.image}
                    />
                ))}             
            </section>
            <section className="frontend-projects grid grid-rows-1 grid-flow-col gap-x-4">
                <hl className="text-2xl font-bold">Frontend Projects</hl>
                {frontendProjects.map((project, index) => (
                    <ProjectCard 
                        key={index} 
                        name={project.name} 
                        owner={project.owner} 
                        description={project.description}
                        numMembers={project.numMembers}
                        nameMembers={project.nameMembers}
                        tags={project.tags}
                        image={project.image}
                    />
                ))}             
            </section>
            <section className="backend-projects grid grid-rows-1 grid-flow-col gap-x-4">
                <hl className="text-2xl font-bold">Backend Projects</hl>
                {backendProjects.map((project, index) => (
                    <ProjectCard 
                        key={index} 
                        name={project.name} 
                        owner={project.owner} 
                        description={project.description}
                        numMembers={project.numMembers}
                        nameMembers={project.nameMembers}
                        tags={project.tags}
                        image={project.image}
                    />
                ))}             
            </section>
            <section className="fullstack-projects grid grid-rows-1 grid-flow-col gap-x-4">
                <hl className="text-2xl font-bold">Fullstack Projects</hl>
                {fullstackProjects.map((project, index) => (
                    <ProjectCard 
                        key={index} 
                        name={project.name} 
                        owner={project.owner} 
                        description={project.description}
                        numMembers={project.numMembers}
                        nameMembers={project.nameMembers}
                        tags={project.tags}
                        image={project.image}
                    />
                ))}             
            </section>
            {/* Any other irrelavent tags. */}
        </div>
    );
}
