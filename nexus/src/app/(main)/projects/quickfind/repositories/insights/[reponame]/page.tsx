"use client";
import { useEffect, useState, use, Suspense } from "react";
import { fetchRepositoryInfo, fetchUserInfo, fetchCommitActivity, RepoResponse, UserResponse, CommitActivityResponse } from "@/lib/github/github";
import { createClient } from "@/utils/supabase/client";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { BlueLoadingSpinner } from "@/app/ui/components/Loading";

export const dynamic = "force-dynamic";

function SearchRepoInsightsSuspense(props: { params: Promise<{ reponame: string }> }) {
  const params = use(props.params);
  const searchParams = useSearchParams();
  const [repo, setRepo] = useState<RepoResponse | null>(null);
  const [owner, setOwner] = useState<UserResponse | null>(null);
  const [commitActivity, setCommitActivity] = useState<CommitActivityResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();
  const repoFullName = params.reponame;
  const username = searchParams.get("username");

  // For testing purposes, use a hardcoded installation ID
  // This should be replaced with the actual installation ID from the user's profile in production
  const testInstallationId = "61874988"; // Example ID - replace with your actual ID

  console.log("SearchParams:", searchParams);
  console.log("Owner:", username);
  console.log("Repo name:", repoFullName);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        if (!username) {
          setError("No username provided");
          setLoading(false);
          return;
        }

        console.log(`Using installation ID: ${testInstallationId} for testing`);

        // Fetch data using the test installation ID
        const [repoData, ownerData, commitData] = await Promise.all([
          fetchRepositoryInfo(repoFullName, username, testInstallationId),
          fetchUserInfo(username, testInstallationId),
          fetchCommitActivity(repoFullName, username, testInstallationId),
        ]);

        setRepo(repoData);
        setOwner(ownerData);
        setCommitActivity(commitData);

        console.log("Repository data loaded:", repoData.name);
        console.log("Owner data loaded:", ownerData.login);
        console.log("Commit data loaded:", commitData.length, "commits");
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load repository data. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    if (username) {
      fetchData();
    } else {
      setError("No username provided");
      setLoading(false);
    }
  }, [repoFullName, username]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <BlueLoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center text-white">
        <h1 className="text-2xl font-bold">Error</h1>
        <p>{error}</p>
      </div>
    );
  }

  if (!repo || !owner) {
    return (
      <div className="text-center text-white">
        <h1 className="text-2xl font-bold">Repository not found</h1>
        <p>The repository you are looking for could not be found.</p>
      </div>
    );
  }

  // Calculate commit activity summary - updated for the new commits endpoint
  const totalCommits = commitActivity ? commitActivity.length : 0;
  console.log("Total commits:", totalCommits);

  return (
    <div className="space-y-6 p-5">
      <h1 className="text-3xl font-bold text-white">{repo.name}</h1>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-lg bg-blackLighter p-6">
          <h2 className="mb-4 text-xl font-bold text-white">Repository Info</h2>
          <div className="space-y-2">
            <p className="text-white">
              <span className="font-bold">Description:</span> {repo.description || "No description available"}
            </p>
            <p className="text-white">
              <span className="font-bold">Stars:</span> {repo.stargazers_count}
            </p>
            <p className="text-white">
              <span className="font-bold">Forks:</span> {repo.forks_count}
            </p>
            <p className="text-white">
              <span className="font-bold">Open Issues:</span> {repo.open_issues_count}
            </p>
            <p className="text-white">
              <span className="font-bold">Created:</span> {new Date(repo.created_at).toLocaleDateString()}
            </p>
            <p className="text-white">
              <span className="font-bold">Last Updated:</span> {new Date(repo.updated_at).toLocaleDateString()}
            </p>
            <Link className="text-white underline" href={repo.html_url} target="_blank">
              Visit Repository
            </Link>
          </div>
        </div>

        <div className="rounded-lg bg-blackLighter p-6">
          <h2 className="mb-4 text-xl font-bold text-white">Owner Info</h2>
          <div className="flex items-center space-x-4">
            {owner.avatar_url && <Image src={owner.avatar_url} alt={owner.login} width={64} height={64} className="rounded-full" />}
            <div>
              <p className="text-lg font-bold text-white">{owner.name || owner.login}</p>
              <p className="text-white">{owner.bio || "No bio available"}</p>
              <p className="text-white">{"Email: " + (owner.email || "No contact info available")}</p>
              <p className="text-white">{"Location: " + owner.location || "No location available"}</p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            <p className="text-white">
              <span className="font-bold">Followers:</span> {owner.followers}
            </p>
            <p className="text-white">
              <span className="font-bold">Following:</span> {owner.following}
            </p>
            <p className="text-white">
              <span className="font-bold">Public Repos:</span> {owner.public_repos}
            </p>
            <Link href={owner.html_url} className="text-white underline" target="_blank">
              Visit Owner's Profile on GitHub
            </Link>
          </div>
        </div>

        <div className="col-span-1 rounded-lg bg-blackLighter p-6 md:col-span-2">
          <h2 className="mb-4 text-xl font-bold text-white">Commit Activity</h2>
          <p className="text-2xl font-bold text-white">{totalCommits} total commits</p>

          {commitActivity && commitActivity.length > 0 ? (
            <div className="mt-4 max-h-80 overflow-y-auto">
              <h3 className="mb-2 text-lg font-bold text-white">Recent Commits</h3>
              <div className="grid gap-2 md:grid-cols-2">
                {commitActivity.slice(0, 10).map((commit: any, index: number) => (
                  <div key={index} className="rounded bg-black/30 p-3">
                    <p className="font-medium text-white">{commit.commit.message.split("\n")[0]}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center">
                        {commit.author && commit.author.avatar_url && (
                          <Image src={commit.author.avatar_url} alt={commit.author.login} width={24} height={24} className="mr-2 rounded-full" />
                        )}
                        <p className="text-sm text-gray-400">{commit.author?.login || commit.commit.author?.name || "Unknown"}</p>
                      </div>
                      <p className="text-xs text-gray-400">{new Date(commit.commit.author?.date || "").toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-white">No commit data available</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function SearchRepoInsights(props: { params: Promise<{ reponame: string }> }) {
  return (
    <Suspense fallback={<BlueLoadingSpinner />}>
      <SearchRepoInsightsSuspense params={props.params} />
    </Suspense>
  );
}
