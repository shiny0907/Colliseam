"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useGithub } from "@/lib/store/github";
import { useUser } from "@/lib/store/user";
import AuthorizeGithubAppButton from "@/app/(main)/projects/quickfind/components/AuthorizeGithubApp";
import { createClient } from "@/utils/supabase/client";
async function getInstallationAccessToken(installationId: string) {
  const response = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_APP_PRIVATE_KEY}`, // Use JWT signed with your private key
      Accept: "application/vnd.github.v3+json",
    },
  });

  const data = await response.json();
  return data.token;
}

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
  const searchParams = useSearchParams();
  const [exists, setExists] = useState<boolean>(false);
  const router = useRouter();
  const { user } = useUser();
  const { githubInstallationId, githubUsername, setGithubUsername, setGithubInstallationId } = useGithub();
  let ghUsername = "";
  let ghInstallationId = "";

  const checkInstallationExists = async () => {
    try {
      const supabase = createClient();
      const { data: userData, error: userDataError } = await supabase.auth.getUser();
      if (userDataError) {
        console.error("Error fetching user data:", userDataError);
      }
      const { data, error } = await supabase.from("github_installations").select("*").eq("user_id", userData?.user!.id!).single();
      if (error) {
        console.log("Error fetching user data:", error);
      } else {
        ghUsername = data.github_username;
        ghInstallationId = data.installation_id;
        console.log("Github username and installationid:", ghUsername, ghInstallationId);
        setGithubUsername(ghUsername);
        setGithubInstallationId(btoa(ghInstallationId));
        setExists(true);
        return true;
      }
    } catch (error) {
      console.log("Error fetching user data:", error);
    }
  };
  // checkInstallationExists();

  // if (checkInstallationExists() === false && !searchParams.get("installation_id")) {
  //   return <BeforeGithub />;
  // }
  if (searchParams.get("installation_id")) {
    const installationId = searchParams.get("installation_id")!;
    ghUsername = user?.user_metadata?.user_name;
    ghInstallationId = installationId;
    sendInstallationId(ghInstallationId, user?.id!, ghUsername);
  }

  if (!githubInstallationId && !searchParams.get("installation_id")) {
    return <BeforeGithub />;
  }

  // useEffect(() => {
  //   const checkInstallation = async () => {
  //     const exists = await checkInstallationExists();
  //     if (!exists && !searchParams.get("installation_id")) {
  //       return <BeforeGithub />;
  //     }
  //   };

  //   checkInstallation();
  // }, []);

  // useEffect(() => {
  //   const checkInstallation = async () => {
  //     const exists = await checkInstallationExists();
  //     if (!exists && !searchParams.get("installation_id")) {
  //       return <BeforeGithub />;
  //     }
  //   };

  //   checkInstallation();
  // }, [searchParams]);

  return (
    <div className="flex h-screen w-full p-4 text-white">
      <div className="flex w-full justify-center">
        <h1 className="text-3xl font-bold">Hi, {githubUsername}, welcome to QuickFind!</h1>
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
