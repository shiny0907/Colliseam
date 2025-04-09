"use server"

import { Endpoints } from "@octokit/types";
import { createClient } from "@/utils/supabase/server";

// Define response types using @octokit/types
export type RepoResponse = Endpoints["GET /repos/{owner}/{repo}"]["response"]["data"];
export type UserResponse = Endpoints["GET /users/{username}"]["response"]["data"];
// Updated to match the commits endpoint instead of commit_activity
export type CommitActivityResponse = Endpoints["GET /repos/{owner}/{repo}/commits"]["response"]["data"];

export type GitHubUserData = {
    login: string;
    name: string | null;
    avatar_url: string;
    html_url: string;
    bio: string | null;
    public_repos: number;
    followers: number;
    following: number;
    created_at: string;
    updated_at: string;
    contributions?: number;
    commit_frequency?: number;
    languages?: Record<string, number>;
    repositories?: Array<{
      name: string;
      description: string | null;
      language: string | null;
      topics: string[];
      size: number;
      stargazers_count: number;
      forks_count: number;
      created_at: string;
      updated_at: string;
    }>;
    issues_opened?: number;
    pull_requests?: number;
  };  

export async function fetchRepositories(user_id: string) {
  try {
    const supabase = await createClient();
    const { data: data2, error: error2 } = await supabase.from("github_installations").select("*").eq("user_id", user_id).single();
    if (error2) {
      console.error("Error fetching installation id (quickfind/page):", error2);
      throw error2;
    }

    // Ensure we're using the www subdomain to avoid redirects
    let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.colliseam.com";
    // Make sure the URL uses the www subdomain
    if (baseUrl.includes("colliseam.com") && !baseUrl.includes("www.colliseam.com")) {
      baseUrl = baseUrl.replace("colliseam.com", "www.colliseam.com");
    }

    const response = await fetch(`${baseUrl}/api/github/repos?installation_id=${btoa(data2.installation_id)}`, {
      method: "GET",
    });

    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Error fetching repositories:", error);
    return [];
  }
}

// Client-side GitHub API functions that call our API endpoints
export const fetchRepositoryInfo = async (repoFullName: string, owner: string, installation_id: string): Promise<RepoResponse> => {
    console.log(`Fetching repo info for ${repoFullName} with installation ID ${installation_id}`);
  
    // Ensure we're using the www subdomain to avoid redirects
    let baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://www.colliseam.com";
    // Make sure the URL uses the www subdomain
    if (baseUrl.includes("colliseam.com") && !baseUrl.includes("www.colliseam.com")) {
      baseUrl = baseUrl.replace("colliseam.com", "www.colliseam.com");
    }
  
    try {
      const response = await fetch(
        `${baseUrl}/api/github/repo-info?repoFullName=${encodeURIComponent(repoFullName)}&owner=${encodeURIComponent(owner)}&installation_id=${installation_id}`,
      );
  
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Error fetching repository: ${response.status} ${response.statusText}`, errorText);
        throw new Error(`Failed to fetch repository info: ${response.statusText}`);
      }
  
      const data = await response.json();
      console.log("Repository data:", data);
      return data;
    } catch (error) {
      console.error("Repository fetch error:", error);
      throw error;
    }
  };
  
  export const fetchUserInfo = async (username: string, installation_id: string): Promise<UserResponse> => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/github/user-info?username=${encodeURIComponent(username)}&installation_id=${installation_id}`,
      );
  
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Error fetching user: ${response.status} ${response.statusText}`, errorText);
        throw new Error(`Failed to fetch user info: ${response.statusText}`);
      }
  
      const data = await response.json();
      console.log("User data:", data);
      return data;
    } catch (error) {
      console.error("User fetch error:", error);
      throw error;
    }
  };
  
  export const fetchCommitActivity = async (repoFullName: string, owner: string, installation_id: string): Promise<CommitActivityResponse> => {
    try {
      const response = await fetch(
        `/api/github/commit-activity?repoFullName=${encodeURIComponent(repoFullName)}&owner=${encodeURIComponent(owner)}&installation_id=${installation_id}`,
      );
  
      if (!response.ok) {
        const errorText = await response.text();
        console.error(`Error fetching commit activity: ${response.status} ${response.statusText}`, errorText);
        throw new Error(`Failed to fetch commit activity: ${response.statusText}`);
      }
  
      const data = await response.json();
      console.log("Commit activity data:", data);
      return data;
    } catch (error) {
      console.error("Commit activity fetch error:", error);
      throw error;
    }
  };
  
  /**
   * Fetches comprehensive GitHub user data for compatibility analysis
   * @param username GitHub username
   * @param installation_id GitHub App installation ID
   * @returns Promise with complete GitHub user data
   */
  export const fetchGitHubUserData = async (username: string, installation_id: string): Promise<GitHubUserData> => {
    try {
      // Fetch basic user information
      const userData = await fetchUserInfo(username, installation_id);
  
      // Initialize the result object with basic user data
      const result: GitHubUserData = {
        login: userData.login,
        name: userData.name, // @ts-expect-error
        avatarUrl: userData.avatar_url,
        bio: userData.bio,
        blog: userData.blog,
        company: userData.company,
        email: userData.email,
        followers: userData.followers,
        following: userData.following,
        location: userData.location,
        public_repos: userData.public_repos,
        twitter_username: userData.twitter_username,
      };
  
      // Fetch user's repositories
      const reposResponse = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/github/user-repos?username=${encodeURIComponent(username)}&installation_id=${installation_id}`,
      );
  
      if (!reposResponse.ok) {
        console.error(`Error fetching repositories: ${reposResponse.status} ${reposResponse.statusText}`);
      } else {
        const repos = await reposResponse.json();
  
        // Process repositories
        result.repositories = repos.map((repo: any) => ({
          name: repo.name,
          description: repo.description,
          language: repo.language,
          topics: repo.topics || [],
          size: repo.size,
          stargazers_count: repo.stargazers_count,
          forks_count: repo.forks_count,
          created_at: repo.created_at,
          updated_at: repo.updated_at,
        }));
  
        // Calculate commit frequency (average commits per week)
        let totalCommits = 0;
        let repoCount = 0;
  
        // Process languages from repositories
        const languageCounts: Record<string, number> = {};
  
        // TypeScript non-null assertion to address the "possibly undefined" error
        for (const repo of result.repositories!) {
          // Only process non-fork repositories
          if (repo.language) {
            languageCounts[repo.language] = (languageCounts[repo.language] || 0) + 1;
          }
  
          // Fetch commit activity for this repo if it's owned by the user
          try {
            const commitResponse = await fetch(
              `${process.env.NEXT_PUBLIC_BASE_URL}/api/github/repo-commits?repoFullName=${encodeURIComponent(username + "/" + repo.name)}&owner=${encodeURIComponent(username)}&installation_id=${installation_id}`,
            );
  
            if (commitResponse.ok) {
              const commitData = await commitResponse.json();
              totalCommits += commitData.length || 0;
              repoCount++;
            }
          } catch (error) {
            console.warn(`Could not fetch commits for ${repo.name}:`, error);
          }
        }
  
        // Calculate average commits
        result.commit_frequency = repoCount > 0 ? totalCommits / repoCount : 0;
        result.languages = languageCounts;
  
        // Fetch contribution data
        try {
          const contributionsResponse = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/api/github/user-contributions?username=${encodeURIComponent(username)}&installation_id=${installation_id}`,
          );
  
          if (contributionsResponse.ok) {
            const contributionsData = await contributionsResponse.json();
            result.contributions = contributionsData.total || 0;
          }
        } catch (error) {
          console.warn(`Could not fetch contributions for ${username}:`, error);
        }
  
        // Fetch issues and PRs
        try {
          const issuesResponse = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/api/github/user-issues?username=${encodeURIComponent(username)}&installation_id=${installation_id}`,
          );
  
          if (issuesResponse.ok) {
            const issuesData = await issuesResponse.json();
            result.issues_opened = issuesData.issues || 0;
            result.pull_requests = issuesData.pullRequests || 0;
          }
        } catch (error) {
          console.warn(`Could not fetch issues for ${username}:`, error);
        }
      }
  
      console.log(`Completed GitHub user data fetch for ${username}:`, result);
      return result;
    } catch (error) {
      console.error(`Error fetching GitHub user data for ${username}:`, error);
      throw new Error(`Failed to fetch GitHub user data: ${error instanceof Error ? error.message : String(error)}`);
    }
  };