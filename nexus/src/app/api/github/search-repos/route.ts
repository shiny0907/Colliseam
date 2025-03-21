import { NextResponse, NextRequest } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getGithubAccessToken } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query"); // required
    const perPage = searchParams.get("perPage") || 50;
    const page = searchParams.get("page") || 1;
    const user_id = searchParams.get("user_id"); // required
    const installation_id = searchParams.get("installation_id"); //required

    if (!query) {
      return NextResponse.json({ error: "Missing query" }, { status: 400 });
    } else if (!user_id) {
      return NextResponse.json({ error: "Missing user ID" }, { status: 400 });
    } else if (!installation_id) {
      return NextResponse.json({ error: "Missing installation ID" }, { status: 400 });
    }

    const canSearch = await checkRequestLimit(user_id);

    if (!canSearch) {
      return NextResponse.json({ error: "Request limit reached. Daily search limit reached (50 per day)" }, { status: 429 });
    }

    const cachedRepos = await getCachedResults(user_id); // Fetch cached repos
    console.log("Cached repos:", cachedRepos);

    if (cachedRepos && cachedRepos.length > 0) {
      console.log("✅ Using cached repositories");
      return NextResponse.json(cachedRepos);
    }

    const token = await getGithubAccessToken(installation_id);
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`;

    const supabase = createClient();
    const { data: accessTokenData, error: accessTokenError } = await supabase.from("kv").select("value").eq("key", installation_id).single();
    if (accessTokenError) {
      console.error("❌ GitHub access token Fetch Failed:", accessTokenError);
      return NextResponse.json({ error: "Failed to generate GitHub token" }, { status: 500 });
    }
    // @ts-expect-error
    const accessToken = accessTokenData?.value?.token;

    console.log("🔄 Fetching new repositories from GitHub...");

    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`, // Use stored token
        Accept: "application/vnd.github.v3+json",
      },
    });

    if (!response.ok) {
      const error = await response.json();
      console.error("Error fetching repositories:", error);
      return NextResponse.json({ error: "Failed to search for repositories" }, { status: 500 });
    }

    const data = await response.json();
    console.log("Response:", data);
    const repos = data.items; // Array of repositories
    console.log("Repos:", repos);
    await saveSearchResults(user_id, repos); // Save to cache

    return NextResponse.json(repos); // Array of repositories
  } catch (error) {
    return NextResponse.json({ error: "Failed to search for repositories" }, { status: 500 });
  }
}

async function checkRequestLimit(userId: string) {
  const supabase = createClient();

  const now = Math.floor(Date.now() / 1000);
  const startOfDay = now - (now % 86400); // Midnight timestamp

  const { data, error } = await supabase.from("kv").select("value").eq("key", `github_quota_${userId}`).single();

  let requestsToday = 0;

  // @ts-expect-error
  if (!error && data && data?.value?.date === startOfDay) {
    // @ts-expect-error
    requestsToday = data.value.count;
  }

  if (requestsToday >= 20) {
    return false; // Limit reached
  }

  // Update request count
  await supabase.from("kv").upsert([{ key: `github_quota_${userId}`, value: { count: requestsToday + 1, date: startOfDay } }]);

  return true;
}

const getCachedResults = async (userId: string) => {
  const supabase = createClient();
  const now = Math.floor(Date.now() / 1000);

  const { data, error } = await supabase.from("kv").select("value").eq("key", `github_repos_${userId}`).single();
  // @ts-expect-error
  if (error || !data || data?.value?.expires_at < now) {
    return null; // No valid cached data
  }
  // @ts-expect-error
  return data.value.repos; // Return cached repos
};

async function saveSearchResults(userId: string, repos: any[]) {
  const supabase = createClient();
  const now = Math.floor(Date.now() / 1000);
  const expiresAt = now + 86400; // Expire after 24 hours (86400 seconds)

  const { error } = await supabase.from("kv").upsert([{ key: `github_repos_${userId}`, value: { repos, expires_at: expiresAt } }]);

  if (error) {
    console.error("Error caching search results (saveSearchResults in search-repos API):", error);
  }
}

// async function getGithubAccessToken(installation_id: string) {
//   try {
//     if (!installation_id) {
//       return {
//         status: 400,
//         body: { error: "Missing installation_id parameter" },
//       };
//     }

//     // Initialize Supabase client
//     const supabase = createClient();

//     const now = Math.floor(Date.now() / 1000); // Current time in seconds

//     // Fetch stored token from KV table
//     const { data, error } = await supabase.from("kv").select("value").eq("key", installation_id).single();

//     if (error) {
//       console.error("⚠️ Error fetching GitHub token from KV:", error.message);
//     }

//     // Check if we have a valid cached token
//     // @ts-expect-error
//     if (data && data.value?.expires_at > now && data.value?.token) {
//       console.log("✅ Using cached GitHub access token");
//       // @ts-expect-error
//       return data?.value?.token;
//     }
//     console.log("🔄 Fetching new GitHub JWT token...");

//     const generateJWT = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/github/generate-jwt`);
//     // const generateJWT = await fetch(`http://localhost:3000/api/github/generate-jwt`);
//     const jwtToken = await generateJWT.json();

//     console.log("JWT Token fetched...", jwtToken);

//     console.log("🔄 Fetching new GitHub access token...");

//     const generateAccessToken = await fetch(`https://api.github.com/app/installations/${installation_id}/access_tokens`, {
//       method: "POST",
//       headers: {
//         Authorization: `Bearer ${jwtToken.token}`,
//         Accept: "application/vnd.github.v3+json",
//       },
//     });

//     const accessTokenFetched = await generateAccessToken.json();
//     console.log("🔄 New gitHub access token...", accessTokenFetched);

//     // Store new token in Supabase KV table
//     console.log("Installation ID:", installation_id);
//     console.log("Installation ID decoded:", installation_id);
//     await supabase.from("kv").upsert([{ key: installation_id, value: { token: accessTokenFetched.token, expires_at: now + 3600 } }]);
//     console.log("✅ GitHub access token fetched and stored");

//     return accessTokenFetched.token;
//   } catch (error) {
//     console.error("Error processing request:", error);
//     return {
//       status: 500,
//       body: { error: "Internal server error" },
//     };
//   }
// }
