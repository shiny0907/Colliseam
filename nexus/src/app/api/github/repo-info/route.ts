import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

// Function moved from auth.ts to avoid client-side import issues
async function getGithubAccessToken(installation_id: string) {
  try {
    if (!installation_id) {
      console.error("Missing installation_id parameter");
      return {
        status: 400,
        body: { error: "Missing installation_id parameter" },
      };
    }

    console.log(`Getting GitHub access token for installation ID: ${installation_id}`);

    // Initialize Supabase client
    const supabase = createClient();

    const now = Math.floor(Date.now() / 1000); // Current time in seconds

    // Fetch stored token from KV table
    const { data, error } = await supabase.from("kv").select("value").eq("key", installation_id).single();

    if (error) {
      console.error("⚠️ Error fetching GitHub token from KV:", error.message);
    }

    // Check if we have a valid cached token
    if (data && typeof data.value === "object" && data.value !== null) {
      const valueObj = data.value as Record<string, any>;
      if (valueObj.expires_at > now && valueObj.token) {
        console.log("✅ Using cached GitHub access token");
        return valueObj.token;
      }
    }

    console.log("🔄 Fetching new GitHub JWT token...");

    const generateJWT = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-jwt`);
    // const generateJWT = await fetch(`http://localhost:3000/api/github/generate-jwt`);

    if (!generateJWT.ok) {
      const errorText = await generateJWT.text();
      console.error(`Error getting JWT token: ${generateJWT.status} ${generateJWT.statusText}`, errorText);
      return {
        status: generateJWT.status,
        body: { error: `JWT token error: ${generateJWT.statusText}` },
      };
    }

    const jwtToken = await generateJWT.json();
    console.log("JWT Token fetched...");

    console.log("🔄 Fetching new GitHub access token...");

    const generateAccessToken = await fetch(`https://api.github.com/app/installations/${installation_id}/access_tokens`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwtToken.token}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!generateAccessToken.ok) {
      const errorText = await generateAccessToken.text();
      console.error(`Error getting access token: ${generateAccessToken.status} ${generateAccessToken.statusText}`, errorText);
      return {
        status: generateAccessToken.status,
        body: { error: `GitHub API error: ${generateAccessToken.statusText}` },
      };
    }

    const accessTokenFetched = await generateAccessToken.json();
    console.log("🔄 New GitHub access token fetched");

    // Store new token in Supabase KV table
    await supabase.from("kv").upsert([
      {
        key: installation_id,
        value: {
          token: accessTokenFetched.token,
          expires_at: now + 3600,
        },
      },
    ]);

    console.log("✅ GitHub access token fetched and stored");

    return accessTokenFetched.token;
  } catch (error) {
    console.error("Error processing request:", error);
    return {
      status: 500,
      body: { error: "Internal server error" },
    };
  }
}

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
      Authorization: `token ${token}`,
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
