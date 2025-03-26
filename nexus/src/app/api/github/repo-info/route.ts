import { NextRequest, NextResponse } from "next/server";
import { getGithubAccessToken } from "@/lib/auth";

// Function moved from auth.ts to avoid client-side import issues

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const repoFullName = searchParams.get("repoFullName");
    const owner = searchParams.get("owner");
    const installation_id = searchParams.get("installation_id");

    console.log(`API route called with repoFullName: ${repoFullName}, installation_id: ${installation_id}`);

    if (!repoFullName || !installation_id) {
      console.error("Missing required parameters");
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    const token = await getGithubAccessToken(installation_id);

    if (!token || typeof token !== "string") {
      console.error("Failed to get GitHub token", token);
      return NextResponse.json({ error: "Failed to get GitHub token" }, { status: 500 });
    }

    console.log(`Successfully got GitHub token, fetching repo info for: ${repoFullName}`);

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
    };

    const response = await fetch(`https://api.github.com/repos/${owner}/${repoFullName}`, {
      headers,
      next: { revalidate: 60 }, // Cache for 60 seconds
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`GitHub API error: ${response.status} ${response.statusText}`, errorText);
      return NextResponse.json({ error: `GitHub API error: ${response.statusText}`, details: errorText }, { status: response.status });
    }

    const data = await response.json();
    console.log("Successfully fetched repository data");
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching repository info:", error);
    return NextResponse.json({ error: "Internal server error", details: error instanceof Error ? error.message : String(error) }, { status: 500 });
  }
}
