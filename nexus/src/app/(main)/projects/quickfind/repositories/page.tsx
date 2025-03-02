"use client";
import { createClient } from "@/utils/supabase/client";
import { useGithub } from "@/lib/store/github";
import { useUser } from "@/lib/store/user";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Search from "@/app/(main)/home/components/search";
import { motion } from "framer-motion";
import AuthorizeGithubAppButton from "@/app/(main)/projects/quickfind/components/AuthorizeGithubApp";
import LinesEllipsis from "react-lines-ellipsis";
import { BlueLoadingSpinner } from "@/app/ui/components/Loading";
async function fetchRepositories(user_id: string) {
  try {
    console.log("Fetching repositories for user ID:", user_id);

    const response = await fetch(`/api/github/middleman/repo?user_id=${user_id}`, {
      method: "GET",
    });

    const data = await response.json();
    console.log("Fetched repositories:", data);
    return data;
  } catch (error) {
    console.error("Error fetching repositories:", error);
  }
}

async function fetchProjects(user_id: string) {
  try {
    console.log("Fetching projects for user ID:", user_id);

    const supabase = createClient();

    const { data, error } = await supabase.from("projects").select("*").eq("owner", user_id);
    if (error) {
      console.error("Error fetching projects:", error);
      throw error;
    }
    console.log("Fetched projects:", data);
    return data;
  } catch (error) {
    console.error("Error fetching repositories:", error);
  }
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

export default function QuickFindRepositories() {
  const searchParams = useSearchParams();
  const [userRepositories, setUserRepositories] = useState<any>([]);
  const [projects, setProjects] = useState<any>([]);
  const { githubInstallationId } = useGithub();
  const [exists, setExists] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);

  const checkInstallationExists = async () => {
    try {
      const supabase = createClient();
      const { data: userData, error: userDataError } = await supabase.auth.getUser();
      if (userDataError) {
        console.error("Error fetching user data:", userDataError);
      }
      const { data, error } = await supabase.from("github_installations").select("*").eq("user_id", userData?.user!.id!).single();
      if (error) {
        console.log("Error fetching installation id (quickfind/page):", error);
        return false;
      } else {
        setExists(true);
        // getUserRepositories();
        return true;
      }
    } catch (error) {
      console.log("Error fetching user data:", error);
      return false;
    }
  };

  useEffect(() => {
    const checkInstallation = async () => {
      const exists = await checkInstallationExists();
      setLoading(false);
      setExists(exists);
    };

    checkInstallation();
  }, []);

  useEffect(() => {
    if (exists) {
      getUserRepositories();
    }
  }, [exists]);

  useEffect(() => {
    console.log("Projects", projects);
  }, [projects]);

  // useEffect(() => {
  //   setLoading2(false);
  // }, [userRepositories.length > 0]);

  async function getUserRepositories() {
    const { data: userData, error: userDataError } = await createClient().auth.getUser();
    if (userDataError) {
      console.error("Error fetching user data:", userDataError);
      return;
    }
    if (userData?.user) {
      const repositories = await fetchRepositories(userData?.user?.id);
      const projectss = await fetchProjects(userData?.user?.id);
      console.log("Repositories:", repositories);
      setUserRepositories(repositories);
      setProjects(projectss);
      setLoading2(false);
    }
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!exists && !searchParams.get("installation_id")) {
    return <BeforeGithub />;
  }

  return (
    <div className="flex h-full w-full flex-col p-4 text-white">
      <div className="flex w-full flex-col justify-center">
        <h1 className="text-3xl font-bold">View your Repositories</h1>
        <p className="text-white/50">
          Note: Your repository needs to be <span className="font-bold text-red-500">public</span> and include{" "}
          <span className="font-bold text-red-500">#Colliseam</span> in the README
        </p>
      </div>
      <div className="my-12 flex w-full items-center justify-between space-x-4">
        <h1 className="text-xl font-bold">Search</h1> <Search />
      </div>
      {loading2 ? (
        <div className="flex h-full w-full flex-col items-center justify-center space-y-2">
          <BlueLoadingSpinner />
          <p className="text-white/50">Loading...</p>
        </div>
      ) : (
        <div className="flex space-x-4">
          <div className="flex w-1/2 flex-col space-y-2">
            <h1 className="text-lg font-semibold">Your Public Repositories</h1>
            <div className="flex flex-col space-y-4">
              {userRepositories?.map((repo: any) => (
                <>
                  {repo.private === false && <RepositoryButton key={repo.id} name={repo.name} description={repo.description || "No description"} />}
                </>
              ))}
            </div>
          </div>
          <div className="flex w-1/2 flex-col space-y-2">
            <h1 className="text-lg font-semibold">Featured on Colliseam</h1>
            <div className="flex flex-col space-y-4">
              {projects?.map((project: any) => (
                <>
                  {project.private === false && (
                    <ProjectsButton key={project.id} name={project.name} description={project.description || "No description"} />
                  )}
                </>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RepositoryButton({ name, description = "" }: any) {
  return (
    <button
      // href={`/projects/${repository.id}`}
      className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/10 p-4 text-white transition-all hover:bg-white/10"
    >
      <div className="flex flex-col text-left">
        <h1 className="text-lg font-bold">{name}</h1>
        {/* <p className="text-white/50">{repository.description}</p> */}
        <LinesEllipsis className="text-white/50" text={description} maxLine="1" ellipsis="..." trimRight basedOn="letters" />
      </div>
    </button>
  );
}
function ProjectsButton({ name, description = "" }: any) {
  return (
    <button
      // href={`/projects/${repository.id}`}
      className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/10 p-4 text-white transition-all hover:bg-white/10"
    >
      <div className="flex flex-col text-left">
        <h1 className="text-lg font-bold">{name}</h1>
        {/* <p className="text-white/50">{repository.description}</p> */}
        <LinesEllipsis className="text-white/50" text={description} maxLine="1" ellipsis="..." trimRight basedOn="letters" />
      </div>
    </button>
  );
}
