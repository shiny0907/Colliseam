import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
const SECRET_KEY = process.env.JWT_SECRET_KEY;

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  // const user_id = searchParams.get("user_id");
  const installation_id = searchParams.get("installation_id");

  // const token = req.headers.get("X-Custom-Authorization")?.split(" ")[1];

  // console.log("Token from GET:", token);
  // console.log("Getting repositories for user ID:", user_id);
  // if (!token) {
  //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // }

  // try {
  //   const decoded = jwt.verify(token, SECRET_KEY!);
  //   console.log("Token decoded:", decoded);
  // } catch (error) {
  //   return NextResponse.json({ error: "Invalid token" }, { status: 401 });
  // }

  // console.log("Getting repositories for user ID:", user_id);
  console.log("Getting installation id:", installation_id);
  console.log("Getting repositories for installation id:", atob(installation_id!));
  // if (!user_id) {
  //   return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
  // }

  // Validate user_id to prevent injection attacks
  // if (!/^[a-zA-Z0-9_-]+$/.test(user_id)) {
  //   return NextResponse.json({ error: "Invalid user ID format" }, { status: 400 });
  // }

  try {
    // const accessToken = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-accesstoken?user_id=${user_id}`, {
    //   method: "GET",
    //   headers: {
    //     "X-Custom-Authorization": `Bearer ${process.env.JWT_SECRET}`, // Use a JWT signed with your private key
    //   },
    // });
    const supabase = createClient();

    const accessTokenFetched = await getGithubAccessToken(atob(installation_id!));
    const { data: accessTokenData, error: accessTokenError } = await supabase.from("kv").select("value").eq("key", atob(installation_id!)).single();
    if (accessTokenError) {
      console.error("❌ GitHub Token Fetch Failed:", accessTokenError);
      return NextResponse.json({ error: "Failed to generate GitHub token" }, { status: 500 });
    }
    // @ts-expect-error
    const accessToken = accessTokenData?.value?.token;
    console.log("Access token from database:", accessTokenData?.value);
    console.log("Access token from GET:", accessTokenFetched);
    console.log("Access token from GET 2:", accessTokenFetched.access_token);
    console.log("Access token from GET 3:", accessTokenFetched.body.access_token);
    // console.log("Access token from GET:", accessTokenFetched.accessToken);
    const response = await fetch("https://api.github.com/installation/repositories", {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/vnd.github.v3+json",
      },
    });

    const data = await response.json();
    console.log("Repositories:", data.repositories);
    return NextResponse.json(data.repositories, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: `Failed to get repositories (api): ${error}` }, { status: 500 });
  }
}

async function getGithubAccessToken(installation_id: string) {
  try {
    // Basic auth check

    // Fixed the logical error in the condition (was using OR instead of AND)

    // Get installation ID from request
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
    if (data && data.value?.expires_at > now) {
      console.log("✅ Using cached GitHub access token");
      // @ts-expect-error
      return new Response(JSON.stringify({ access_token: data?.value?.token }), { headers: { "Content-Type": "application/json" } });
    }
    console.log("🔄 Fetching new GitHub JWT token...");

    const generateJWT = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-jwt`);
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
