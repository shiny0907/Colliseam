import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
const GITHUB_API_URL = "https://api.github.com";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const owner = searchParams.get("owner");
    const repo = searchParams.get("repo");
    const installation_id = searchParams.get("installation_id");

    if (!owner || !repo) {
      return NextResponse.json({ error: "Missing owner or repo name" }, { status: 400 });
    }

    const accessTokenAwait = await getGithubAccessToken(installation_id!);
    console.log("Access token awaited:", accessTokenAwait);

    const supabase = createClient();
    const { data: accessTokenData, error: accessTokenError } = await supabase.from("kv").select("value").eq("key", atob(installation_id!)).single();
    if (accessTokenError) {
      console.error("❌ GitHub access token Fetch Failed:", accessTokenError);
      return NextResponse.json({ error: "Failed to fetch GitHub access token from database (API README)" }, { status: 500 });
    }
    // @ts-expect-error
    const accessToken = accessTokenData?.value?.token;
    // console.log("Access token from GET:", accessTokenFetched.accessToken);

    // Fetch the README file
    const readmeResponse = await fetch(`${GITHUB_API_URL}/repos/${owner}/${repo}/readme`, {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${accessToken}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "Colliseam",
      },
    });

    if (readmeResponse.status === 404) {
      return NextResponse.json({ message: "No README file found", hasReadme: false });
    }
    if (!readmeResponse.ok) {
      return NextResponse.json({ error: "Failed to fetch README" }, { status: readmeResponse.status });
    }

    const readmeData = await readmeResponse.json();
    const readmeContent = Buffer.from(readmeData.content, "base64").toString("utf-8");

    // Check for #Colliseam
    const hasColliseamTag = readmeContent.includes("#Colliseam");

    return NextResponse.json({
      hasReadme: true,
      hasColliseamTag,
      message: hasColliseamTag ? "README contains #Colliseam" : "README does not contain #Colliseam",
      readmeContent: readmeContent,
    });
  } catch (error) {
    return NextResponse.json({ error: error }, { status: 500 });
  }
}

async function getGithubAccessToken(installation_id: string) {
  try {
    if (!installation_id) {
      return {
        status: 400,
        body: { error: "Missing installation_id parameter" },
      };
    }

    // Initialize Supabase client
    const supabase = createClient();

    const now = Math.floor(Date.now() / 1000); // Current time in seconds

    // Fetch stored token from KV table
    const { data, error } = await supabase.from("kv").select("value").eq("key", installation_id).single();

    if (error) {
      console.error("⚠️ Error fetching GitHub token from KV:", error.message);
    }

    // Check if we have a valid cached token
    // @ts-expect-error
    if (data && data.value?.expires_at > now && data.value?.token) {
      console.log("✅ Using cached GitHub access token");
      // @ts-expect-error
      return data?.value?.token;
    }
    console.log("🔄 Fetching new GitHub JWT token...");

    const generateJWT = await fetch(`https://colliseam.com/api/github/generate-jwt`);
    // const generateJWT = await fetch(`http://localhost:3000/api/github/generate-jwt`);
    const jwtToken = await generateJWT.json();

    console.log("JWT Token fetched...", jwtToken);

    console.log("🔄 Fetching new GitHub access token...");

    const generateAccessToken = await fetch(`https://api.github.com/app/installations/${installation_id}/access_tokens`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${jwtToken.token}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    const accessTokenFetched = await generateAccessToken.json();
    console.log("🔄 New gitHub access token...", accessTokenFetched);

    // Store new token in Supabase KV table
    await supabase.from("kv").upsert([{ key: installation_id, value: { token: accessTokenFetched.token, expires_at: now + 3600 } }]);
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
