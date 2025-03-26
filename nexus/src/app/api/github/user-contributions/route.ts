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

    // GitHub doesn't have a direct API for contribution counts, so we'll use events as a proxy
    // This is a simplified approach - for more accurate data, you might need to scrape the contributions calendar
    const response = await fetch(`https://api.github.com/users/${username}/events?per_page=100`, {
      headers,
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      return NextResponse.json({ error: `GitHub API error: ${response.statusText}` }, { status: response.status });
    }

    const events = await response.json();

    // Count different types of contributions
    const pushEvents = events.filter((event: any) => event.type === "PushEvent").length;
    const pullRequestEvents = events.filter((event: any) => event.type === "PullRequestEvent" || event.type === "PullRequestReviewEvent").length;
    const issueEvents = events.filter((event: any) => event.type === "IssuesEvent").length;

    // Calculate total contributions (this is just recent activity, not all-time)
    const total = pushEvents + pullRequestEvents + issueEvents;

    // For a more accurate count, we would need to use the GraphQL API or scrape the contributions calendar
    // This is a simplified approximation

    return NextResponse.json({
      total,
      pushEvents,
      pullRequestEvents,
      issueEvents,
    });
  } catch (error) {
    console.error("Error fetching user contributions:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
