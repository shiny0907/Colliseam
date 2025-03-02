"use client";
import { createClient } from "@/utils/supabase/client";
import { useGithub } from "@/lib/store/github";
import { useUser } from "@/lib/store/user";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Search from "@/app/(main)/home/components/search";
import BeforeGithub from "@/app/(main)/projects/quickfind/page";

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
export default function QuickFindRepositories() {
  const [userRepositories, setUserRepositories] = useState<any>([]);
  const { githubInstallationId } = useGithub();
  const { user } = useUser();

  if (!githubInstallationId) {
    return <BeforeGithub />;
  }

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
    }
  }

  useEffect(() => {
    getUserRepositories();
  }, []);

  useEffect(() => {
    console.log("userRepositories:", userRepositories);
    // const repos = Object.keys(userRepositories);
    // const repo = repos[0];
    // console.log("Single repo:", repo);
  }, [userRepositories]);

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
      <div className="flex space-x-4">
        <div className="flex flex-col space-y-2">
          <h1 className="text-lg font-semibold">Public Repositories</h1>
          <div className="flex flex-col space-y-4">
            {userRepositories.map((repo: any) => (
              <>
                {repo.private === false && (
                  <button
                    key={repo.id}
                    // href={`/projects/${repository.id}`}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/10 p-4 text-white transition-all hover:bg-white/10"
                  >
                    <div className="flex flex-col text-left">
                      <h1 className="text-lg font-bold">{repo.name}</h1>
                      <p className="text-white/50">{repo.description}</p>
                    </div>
                  </button>
                )}
              </>
            ))}
          </div>
        </div>
        <div className="flex flex-col space-y-2">
          <h1 className="text-lg font-semibold">Private Repositories</h1>
          <div className="flex flex-col space-y-4">
            {userRepositories.map((repo: any) => (
              <>
                {repo.private === true && (
                  <button
                    key={repo.id}
                    // href={`/projects/${repository.id}`}
                    className="flex w-full cursor-pointer items-center justify-between rounded-lg border border-white/10 p-4 text-white transition-all hover:bg-white/10"
                  >
                    <div className="flex flex-col text-left">
                      <h1 className="text-lg font-bold">{repo.name}</h1>
                      <p className="text-white/50">{repo.description}</p>
                    </div>
                  </button>
                )}
              </>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

async function getInstallationAccessToken(installationId: string) {
  const response = await fetch(`https://api.github.com/app/installations/${installationId}/access_tokens`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_APP_PRIVATE_KEY}`, // Use a JWT signed with your private key
      Accept: "application/vnd.github.v3+json",
    },
  });

  const data = await response.json();
  return data.token; // This token is valid for 1 hour
}
