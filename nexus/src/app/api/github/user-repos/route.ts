import { NextRequest, NextResponse } from "next/server";
import { getGithubAccessToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");
    const installation_id = searchParams.get("installation_id");

    // Get subscription status from headers (set by middleware)
    const userSubscription = request.headers.get("x-user-subscription") || "basic";
    const includePrivate = userSubscription === "pro" || userSubscription === "advanced";

    if (!username || !installation_id) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    console.log("Username from user-repos api:", username);
    console.log("Installation ID from user-repos api:", installation_id);

    const token = await getGithubAccessToken(installation_id);

    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Failed to get GitHub token" }, { status: 500 });
    }

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
    };

    // Determine which endpoint to use based on whether we want private repos
    // For private repos, we need to use the authenticated user endpoint
    const repoEndpoint = includePrivate
      ? `https://api.github.com/user/repos?per_page=100&sort=updated`
      : `https://api.github.com/users/${username}/repos?per_page=100&sort=updated`;

    // Fetch user's repositories with additional details
    const response = await fetch(repoEndpoint, {
      headers,
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      return NextResponse.json({ error: `GitHub API error: ${response.statusText}` }, { status: response.status });
    }

    const repos = await response.json();

    // Filter repos to only include those owned by the requested username
    // This is necessary because the authenticated endpoint returns all repos the user has access to
    const filteredRepos = includePrivate ? repos.filter((repo: any) => repo.owner.login.toLowerCase() === username.toLowerCase()) : repos;

    // For each repository, fetch topics
    const reposWithTopics = await Promise.all(
      filteredRepos.map(async (repo: any) => {
        try {
          // Fetch topics for this repository
          const topicsResponse = await fetch(`https://api.github.com/repos/${username}/${repo.name}/topics`, {
            headers: {
              ...headers,
              Accept: "application/vnd.github.mercy-preview+json", // Required for topics API
            },
            next: { revalidate: 300 },
          });

          if (topicsResponse.ok) {
            const topicsData = await topicsResponse.json();
            repo.topics = topicsData.names || [];
          } else {
            repo.topics = [];
          }

          return repo;
        } catch (error) {
          console.warn(`Error fetching topics for ${repo.name}:`, error);
          repo.topics = [];
          return repo;
        }
      }),
    );

    console.log(`Fetched ${reposWithTopics.length} repositories for ${username}`);
    return NextResponse.json(reposWithTopics);
  } catch (error) {
    console.error("Error fetching user repositories:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
