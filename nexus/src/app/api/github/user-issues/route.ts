import { NextRequest, NextResponse } from "next/server";
import { getGithubAccessToken } from "@/lib/auth";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get("username");
    const installation_id = searchParams.get("installation_id");

    if (!username || !installation_id) {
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

    // Fetch issues created by the user
    const issuesResponse = await fetch(`https://api.github.com/search/issues?q=author:${username}+type:issue&per_page=100`, {
      headers,
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    // Fetch pull requests created by the user
    const prsResponse = await fetch(`https://api.github.com/search/issues?q=author:${username}+type:pr&per_page=100`, {
      headers,
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!issuesResponse.ok || !prsResponse.ok) {
      return NextResponse.json(
        { error: `GitHub API error: ${!issuesResponse.ok ? issuesResponse.statusText : prsResponse.statusText}` },
        { status: !issuesResponse.ok ? issuesResponse.status : prsResponse.status },
      );
    }

    const issuesData = await issuesResponse.json();
    const prsData = await prsResponse.json();

    return NextResponse.json({
      issues: issuesData.total_count || 0,
      pullRequests: prsData.total_count || 0,
    });
  } catch (error) {
    console.error("Error fetching user issues and PRs:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
