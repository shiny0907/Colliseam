import { NextRequest, NextResponse } from "next/server";
import { getGithubAccessToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const repoFullName = searchParams.get("repoFullName");
    const owner = searchParams.get("owner");
    const installation_id = searchParams.get("installation_id");

    if (!repoFullName || !owner || !installation_id) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    const token = await getGithubAccessToken(installation_id);

    if (!token || typeof token !== "string") {
      return NextResponse.json({ error: "Failed to get GitHub token" }, { status: 500 });
    }

    const headers = {
      Authorization: `token ${token}`,
      Accept: "application/vnd.github.v3+json",
    };

    // Fetch recent commits for the repository
    const response = await fetch(`https://api.github.com/repos/${repoFullName}/commits?per_page=100`, {
      headers,
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      return NextResponse.json({ error: `GitHub API error: ${response.statusText}` }, { status: response.status });
    }

    const commits = await response.json();
    console.log(`Fetched ${commits.length} commits for ${repoFullName}`);

    return NextResponse.json(commits);
  } catch (error) {
    console.error("Error fetching repository commits:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
