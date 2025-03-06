"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useUser } from "@/lib/store/user";
import { createClient } from "@/utils/supabase/client";
import AuthorizeGithubAppButton from "@/app/(main)/projects/quickfind/components/AuthorizeGithubApp";
import Image from "next/image";
import { motion } from "framer-motion";
import Link from "next/link";
import Search from "@/app/(main)/home/components/search";
import { BlueLoadingSpinner } from "@/app/ui/components/Loading";
import LinesEllipsis from "react-lines-ellipsis";

// icons
import Collaborators from "public/icons/quickfind-collaborators.svg";
import ClockBackwards from "public/icons/quickfind-clock_backward.svg";
import Star from "public/icons/quickfind-star.svg";
import Github from "public/icons/social-githubw.svg";
import { IoIosSearch } from "react-icons/io";

async function sendInstallationId(installationId: string, user_id: string, github_username: string) {
  const response = await fetch(`/api/github/install_id`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ installation_id: installationId, user_id, github_username }), // Send in the request body
  });

  const data = await response.json();
  console.log("Data from sendInstallationId:", data);
}

export default function QuickFind() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  // const [exists, setExists] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [projects, setProjects] = useState<any[]>([]);
  const router = useRouter();
  const { user } = useUser();
  let ghUsername = "";
  let ghInstallationId = "";

  // if (loading) {
  //   return (
  //     <div className="flex h-screen w-full items-center justify-center">
  //       <BlueLoadingSpinner />
  //       <p className="font-bold text-white/50">Loading...</p>
  //     </div>
  //   );
  // }

  // if (!exists && !searchParams.get("installation_id")) {
  //   return <BeforeGithub />;
  // }

  // if (searchParams.get("installation_id")) {
  //   const installationId = searchParams.get("installation_id")!;
  //   ghUsername = user?.user_metadata?.user_name;
  //   ghInstallationId = installationId;
  //   sendInstallationId(ghInstallationId, user?.id!, ghUsername);
  // }

  async function getProjects() {
    try {
      console.log("Fetching projects...");
      const { data: projectData, error: projectError } = await supabase.from("projects").select("*");
      if (projectError) {
        console.error("Error fetching projects:", projectError);
        throw projectError;
      }

      setProjects(projectData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  }

  useEffect(() => {
    getProjects();
  }, []);

  async function SearchProjects(query: string) {
    try {
      if (query === "") {
        getProjects();
        return;
      }
      setLoading(true);
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("*")
        .or(`name.ilike.%${query}%,description.ilike.%${query}%,owner_username.ilike.%${query}%`);

      if (projectError) {
        console.error("Error fetching projects:", projectError);
        throw projectError;
      }

      setProjects(projectData);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  }

  return (
    <div className="flex h-full w-5/6 flex-col p-4 text-white">
      <div className="mt-8 flex flex-col items-center justify-center">
        <div className="flex w-full flex-col items-center justify-center">
          <h1 className="text-3xl font-bold">QuickFind</h1>
          <p className="font-semibold text-white/50">Find publically available projects.</p>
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
                onChange={(e) => SearchProjects(e.target.value)}
                type="text"
                className="flex-1 border-none bg-transparent py-2 text-white outline-none"
              />
            </div>
          </nav>
        </div>
      </div>
      {loading ? (
        <div className="flex h-full w-full flex-col items-center justify-center space-y-2">
          <BlueLoadingSpinner />
          <p className="text-white/50">Loading...</p>
        </div>
      ) : (
        <div className="flex space-x-4">
          <div className="flex w-full flex-col items-center justify-center space-y-2">
            <div className="flex w-full flex-col space-y-4">
              <div className="grid grid-flow-row grid-cols-3 gap-4">
                {projects?.map((project: any) => (
                  <ProjectsCard
                    key={project.id}
                    name={project.name}
                    description={project.description || "No description"}
                    isPrivate={project.is_private}
                    onGithub={project.on_github}
                    // className="cursor-pointer"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectsCard({ name, description, isPrivate, onGithub }: { name: string; description: string; isPrivate: boolean; onGithub: boolean }) {
  const router = useRouter();
  return (
    <div
      className={`flex h-[14rem] w-full cursor-pointer flex-col items-center justify-between rounded-xl bg-blackLight/50 p-4 text-white transition-all hover:bg-blackLighter/50`}
    >
      <div className="">
        <div className="flex flex-col space-y-4 text-left">
          <div className="flex w-full justify-between">
            {/* <h1 className="text-xl font-bold">{name}</h1> */}
            <div className="flex items-center space-x-1">
              <LinesEllipsis className="text-xl font-bold text-white" text={name} maxLine="1" ellipsis="..." trimRight basedOn="letters" />
              <p className="mb-[0.1rem] mt-auto text-sm font-bold text-white/25">{isPrivate ? "Private" : "Public"}</p>
            </div>
            {onGithub && <Image src={Github} alt={"Github"} width={20} height={20} />}
          </div>
          <LinesEllipsis className="font-semibold text-white/50" text={description} maxLine="3" ellipsis="..." trimRight basedOn="words" />
        </div>
      </div>
      <div className="flex space-x-2">{/* tags */}</div>
      <div className="flex w-full justify-between">
        <div className="flex space-x-2">
          <div className="flex items-center space-x-1">
            <Image
              src={ClockBackwards}
              alt={"Time spent on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          <div className="flex items-center space-x-1">
            <Image
              src={Collaborators}
              alt={"Number of collaborators"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
          <div className="flex items-center space-x-1">
            <Image
              src={Star}
              alt={"Number of stars on project"}
              width={20}
              height={20}
              // className="rounded-full transition-all duration-100 ease-in-out hover:bg-blackLight"
            />
          </div>
        </div>
        <button
          onClick={() => router.push(`/project/${name}`)}
          className="rounded-full bg-primary px-4 py-1 text-center text-base font-medium text-white hover:bg-primaryHover"
        >
          Join
        </button>
      </div>
    </div>
  );
}

function BeforeGithub() {
  const [showButton, setShowButton] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowButton(true);
    }, 2000); // Delay before button appears

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="flex h-screen w-full items-center justify-center bg-black text-white">
      {!showButton ? (
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 1 }}
          className="absolute text-3xl font-bold"
        >
          Welcome to Quick Find
        </motion.h1>
      ) : (
        <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="px-4 py-2 text-white">
          <AuthorizeGithubAppButton className="w-full px-2" />
        </motion.button>
      )}
    </div>
  );
}
