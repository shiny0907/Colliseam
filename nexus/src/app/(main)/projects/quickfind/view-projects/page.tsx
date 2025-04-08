"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BlueLoadingSpinner } from "@/ui/Loading";
import LinesEllipsis from "react-lines-ellipsis";
import { useDisclosure } from "@heroui/react";
import { IoIosSearch } from "react-icons/io";

export const dynamic = "force-dynamic";

export default function QuickFindViewProjects() {
  const supabase = createClient();
  const [loading2, setLoading2] = useState(true);
  const [projects, setProjects] = useState<any[]>([]);
  const [savedProjects, setSavedProjects] = useState<any[]>([]);

  async function getUserProjects() {
    try {
      const { data: userData, error: userError } = await supabase.auth.getUser();
      if (userError) {
        console.error("Error fetching user data:", userError);
        throw userError;
      }

      const { data: projectData, error: projectError } = await supabase.from("projects").select("*").eq("owner", userData?.user?.id);
      if (projectError) {
        console.error("Error fetching projects:", projectError);
        throw projectError;
      }
      setProjects(projectData);
      setSavedProjects(projectData);
      setLoading2(false);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  }

  const handleSearch = (searchTerm: string) => {
    // If search term is empty or just whitespace, reset to original projects
    if (!searchTerm || searchTerm.trim() === "") {
      setProjects(savedProjects);
      return;
    }

    // Filter projects based on search term
    const filteredProjects = savedProjects.filter((project) => project.name.toLowerCase().includes(searchTerm.toLowerCase()));
    setProjects(filteredProjects);
  };

  useEffect(() => {
    getUserProjects();
  }, []);
  return (
    <Suspense fallback={<BlueLoadingSpinner />}>
      <div className="flex h-full flex-col p-4 px-12 text-white">
        <div className="mt-8 flex flex-col items-center justify-center">
          <div className="flex w-full flex-col items-center justify-center">
            <h1 className="text-3xl font-bold">QuickFind</h1>
            <p className="mt-2 font-semibold text-white/50">View your projects.</p>
          </div>
          <div className="my-[2.15rem] flex w-full items-center justify-between space-x-4">
            <nav className="flex w-full items-center justify-between gap-5">
              <div className="flex flex-1 items-center gap-1.5 rounded-full bg-blackLight">
                <label className="cursor-pointer" htmlFor="searchInput">
                  <IoIosSearch className="ml-3 text-2xl text-white opacity-75" />
                </label>
                <input
                  id="searchInput"
                  placeholder="Search"
                  type="text"
                  onChange={(e) => handleSearch(e.target.value)}
                  className="flex-1 border-none bg-transparent py-2 text-white outline-none"
                />
              </div>
            </nav>
          </div>
        </div>
        {loading2 ? (
          <div className="flex h-full w-full flex-col items-center justify-center space-y-2">
            <BlueLoadingSpinner />
            <p className="text-white/50">Loading...</p>
          </div>
        ) : (
          <div className="flex space-x-4">
            <div className="flex w-full flex-col items-center justify-center space-y-2">
              <div className="flex w-full flex-col space-y-4">
                {projects?.map((project: any) => (
                  <ProjectsCard
                    key={project.id}
                    name={project.name}
                    description={project.description || "No description"}
                    isPrivate={project.is_private}
                    onGithub={project.on_github}
                  />
                ))}
                {projects?.length === 0 && (
                  <div className="flex w-full flex-col items-center justify-center rounded-lg border border-white/10 p-4 text-white">
                    <p className="mb-2 text-lg font-semibold text-white/50">No projects found!</p>
                    <p className="mb-2 text-white/50">Add a project from Github, or create a new one.</p>
                    <div className="flex space-x-4">
                      <Link
                        href="/projects/quickfind/repositories"
                        className="cursor-pointer rounded-full bg-primary px-3 py-1 font-semibold text-white"
                      >
                        Add from Github
                      </Link>
                      <Link href="/projects/create" className="cursor-pointer rounded-full bg-primary px-3 py-1 font-semibold text-white">
                        Create a new project
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Suspense>
  );
}

function ProjectsCard({
  name,
  description = "",
  isPrivate,
  onGithub,
  className,
}: {
  name: string;
  description?: string;
  isPrivate: boolean;
  onGithub?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const { isOpen, onOpen, onOpenChange } = useDisclosure();

  return (
    <>
      <div
        className={` ${className} flex w-full cursor-pointer items-center justify-between rounded-xl bg-blackLight/50 p-4 text-white transition-all hover:bg-blackLighter/50`}
        onClick={() => router.push(`/projects/${name}`)}
      >
        <div className="flex w-full flex-col space-y-4">
          <div className="flex flex-col text-left">
            <div className="flex space-x-1 font-medium">
              <h1 className="text-xl font-bold">{name}</h1>
              <p className="mb-[0.1rem] mt-auto text-sm font-bold text-white/50">{isPrivate ? "Private" : "Public"}</p>
            </div>
            <div className="line-clamp-3 font-semibold text-white/50">{description}</div>
          </div>
          <div className="bottom-0 flex w-full">
            <button
              className="ml-auto rounded-full bg-primary px-3 py-1 font-medium"
              onClick={(e) => {
                e.stopPropagation();
                router.push(`/projects/${name}`);
              }}
            >
              View
            </button>
          </div>
        </div>
      </div>
      {/* <AddRepoToColliseam isOpen={isOpen} onOpen={onOpen} onOpenChange={onOpenChange} repo={repo} /> */}
    </>
  );
}
