import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { getGithubAccessToken } from "@/lib/auth";

// Use edge runtime to fix cookies API issue
export const runtime = 'edge';

// Cache duration in seconds (1 hour)
const CACHE_DURATION = 3600;

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const query = searchParams.get("query"); // required
    const perPage = searchParams.get("perPage") || 50;
    const page = searchParams.get("page") || 1;
    const user_id = searchParams.get("user_id"); // required
    const installation_id = searchParams.get("installation_id"); //required
    const forceRefresh = searchParams.get("force_refresh") === "true";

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

    const supabase = await createClient();
    const cacheKey = `github_search_${user_id}_${encodeURIComponent(query)}_${page}_${perPage}`;
    
    // Check for cached results if not forcing refresh
    if (!forceRefresh) {
      const { data: cachedData, error } = await supabase
        .from("kv")
        .select("value, updated_at")
        .eq("key", cacheKey)
        .single();
      
      if (!error && cachedData && cachedData.updated_at) {
        const updatedAt = new Date(cachedData.updated_at);
        const now = new Date();
        const cacheAge = Math.floor((now.getTime() - updatedAt.getTime()) / 1000);
        
        // Use cache if it's less than the cache duration
        if (cacheAge < CACHE_DURATION) {
          console.log("✅ Using cached search results, age:", cacheAge, "seconds");
          // @ts-expect-error
          return NextResponse.json(cachedData.value.repos, {
            headers: {
              'Cache-Control': `max-age=${CACHE_DURATION - cacheAge}`,
              'X-Cache': 'HIT',
              'X-Cache-Age': `${cacheAge}`
            }
          });
        }
      }
    }

    const token = await getGithubAccessToken(installation_id, forceRefresh);
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=${perPage}&page=${page}`;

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
    
    // Store the results in cache
    await supabase
      .from("kv")
      .upsert([{ 
        key: cacheKey, 
        value: { 
          repos: repos,
          query: query,
          page: page,
          perPage: perPage
        }, 
        updated_at: new Date().toISOString() 
      }]);
    
    console.log("✅ Search results cached with key:", cacheKey);

    return NextResponse.json(repos, {
      headers: {
        'Cache-Control': `max-age=${CACHE_DURATION}`,
        'X-Cache': 'MISS'
      }
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to search for repositories" }, { status: 500 });
  }
}

async function checkRequestLimit(userId: string) {
  const supabase = await createClient();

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
