"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect, useMemo, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useUser } from "@/lib/store/user";
import Link from "next/link";
import Search from "@/app/(main)/home/components/search";
import { motion } from "framer-motion";
import AuthorizeGithubAppButton from "@/app/(main)/projects/quickfind/components/AuthorizeGithubApp";
import LinesEllipsis from "react-lines-ellipsis";

import { BlueLoadingSpinner } from "@/app/ui/components/Loading";
import { useDisclosure } from "@nextui-org/react";
import AddRepoToColliseam from "../components/AddRepoToColliseam";

async function fetchRepositories(user_id: string) {
  try {
    console.log("Fetching repositories for user ID:", user_id);
    const supabase = createClient();
    const { data: data2, error: error2 } = await supabase.from("github_installations").select("*").eq("user_id", user_id).single();
    if (error2) {
      console.error("Error fetching installation id (quickfind/page):", error2);
      throw error2;
    }
    console.log("Fetched installation id (quickfind/page):", data2.installation_id);

    const response = await fetch(`/api/github/repos?installation_id=${btoa(data2.installation_id)}`, {
      method: "GET",
    });

    const data = await response.json();
    console.log("Fetched repositories:", data);
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error fetching repositories:", error);
    return [];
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

async function sendInstallationId({ installation_id, username }: { installation_id: string; username: string }) {
  try {
    const supabase = createClient();
    const { data: userData, error: userDataError } = await supabase.auth.getUser();
    if (userDataError) {
      console.error("Error fetching user data:", userDataError);
    }
    const { data, error } = await supabase
      .from("github_installations")
      .upsert({ user_id: userData?.user!.id!, github_username: username, installation_id: installation_id });
    if (error) {
      console.error("Error sending installation id (quickfind/page):", error);
      return;
    }
    console.log("Installation id sent to database:", data);
  } catch (error) {
    console.error("Error sending installation id to database:", error);
  }
}

export default function QuickFindAddGithubRepos() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useUser();
  const [userRepositories, setUserRepositories] = useState<any[]>([]);
  const [exists, setExists] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [loading2, setLoading2] = useState<boolean>(true);
  const [ghUsername, setGhUsername] = useState("");
  const [ghInstallationId, setGhInstallationId] = useState("");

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

  async function getUserRepositories() {
    const { data: userData, error: userDataError } = await createClient().auth.getUser();
    if (userDataError) {
      console.error("Error fetching user data:", userDataError);
      return;
    }
    if (userData?.user) {
      const repositories = await fetchRepositories(userData?.user?.id);
      console.log("Repositories:", repositories);
      setUserRepositories(repositories);
      setLoading2(false);
    }
  }

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!exists && !searchParams.get("installation_id")) {
    return <BeforeGithub />;
  }

  if (searchParams.get("installation_id") && !exists) {
    const installationId = searchParams.get("installation_id")!;
    setGhUsername(user?.user_metadata?.user_name || "");
    setGhInstallationId(installationId);
    sendInstallationId({ installation_id: ghInstallationId, username: ghUsername });
  }

  return (
    <div className="flex h-full w-5/6 flex-col p-4 text-white">
      <div className="mt-8 flex flex-col items-center justify-center">
        <div className="flex w-full flex-col items-center justify-center">
          <h1 className="text-3xl font-bold">QuickFind</h1>
          <p className="font-semibold text-white/50">Convert your Github repositories into projects.</p>
        </div>
        <div className="my-[2.15rem] flex w-full items-center justify-between space-x-4">
          <Search />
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
              {userRepositories?.map((repo: any) => (
                <AddOrViewProjectsCard
                  key={repo.id}
                  name={repo.name}
                  description={repo.description || "No description"}
                  link={repo.html_url}
                  repo={repo}
                  className="w-4/5"
                />
              ))}
              {userRepositories?.length === 0 && (
                <div className="flex w-full flex-col items-center justify-center rounded-lg border border-white/10 p-4 text-white">
                  <p className="mb-2 text-lg font-semibold text-white/50">No public repositories found!</p>
                  <p className="mb-2 text-white/50">Make a repository public, or create a new one.</p>
                  <div className="flex space-x-4">
                    <Link
                      href={`https://github.com/${user?.user_metadata?.user_name}?tab=repositories`}
                      className="cursor-pointer rounded-full bg-primary px-3 py-1 font-semibold text-white hover:bg-primaryHover"
                    >
                      Make public
                    </Link>
                    <Link
                      href="https://github.com/new"
                      target="_blank"
                      className="cursor-pointer rounded-full bg-primary px-3 py-1 font-semibold text-white hover:bg-primaryHover"
                    >
                      Create a new repo
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AddOrViewProjectsCard({
  name,
  description = "",
  link,
  repo,
  className,
}: {
  name: string;
  description?: string;
  link: string;
  repo: any;
  className?: string;
}) {
  const router = useRouter();
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [installationId, setInstallationId] = useState<string>("");

  async function getInstallationId() {
    try {
      const { data: userData, error: userDataError } = await createClient().auth.getUser();
      if (userDataError) {
        console.error("Error fetching user data:", userDataError);
        return;
      }
      if (userData?.user) {
        const { data, error } = await createClient().from("github_installations").select("*").eq("user_id", userData?.user?.id!).single();
        if (error) {
          console.error("Error fetching installation id:", error);
          return;
        }
        setInstallationId(btoa(data.installation_id));
      }
    } catch (error) {
      console.error("Error fetching installation id (quickfind/page):", error);
    }
  }

  useEffect(() => {
    getInstallationId();
  }, [name]);

  useEffect(() => {
    console.log("Installation ID:", installationId);
  }, [installationId]);

  return (
    <>
      <button
        className={` ${className} flex w-full cursor-pointer items-center justify-between rounded-xl bg-blackLight/50 p-4 text-white transition-all hover:bg-blackLighter/50`}
      >
        <div className="flex w-full flex-col space-y-4">
          <div className="flex flex-col text-left">
            <div className="flex space-x-1 font-medium">
              <h1 className="text-xl font-bold">{name}</h1>
              <p className="mb-[0.1rem] mt-auto text-sm font-bold text-white/50">{repo?.private ? "Private" : "Public"}</p>
            </div>
            <LinesEllipsis className="font-semibold text-white/50" text={description} maxLine="3" ellipsis="..." trimRight basedOn="letters" />
          </div>
          <div className="bottom-0 flex w-full">
            <button onClick={onOpen} className="ml-auto rounded-full bg-primary px-3 py-1 font-medium">
              Create
            </button>
          </div>
        </div>
      </button>
      <AddRepoToColliseam isOpen={isOpen} onOpen={onOpen} onOpenChange={onOpenChange} repo={repo} installationId={installationId} />
    </>
  );
}
