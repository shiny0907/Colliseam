import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubUserData } from "@/lib/github";
import { calculateUserCompatibility, enhanceCompatibilityWithAI, GitHubUserData } from "@/app/(main)/projects/quickfind/functions/compatibilityAlgorithm";
import { createClient } from "@/utils/supabase/server";

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204 });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const user1 = searchParams.get("user1");
    const user2 = searchParams.get("user2");
    const installation_id = searchParams.get("installation_id");

    // Get subscription status from headers (set by middleware)
    const userSubscription = request.headers.get("x-user-subscription") || "basic";
    const hasPro = userSubscription === "pro" || userSubscription === "advanced";

    // Always include private repos for pro/advanced users
    const includePrivate = hasPro;

    console.log(`[user-compatibility] User subscription: ${userSubscription}, includePrivate: ${includePrivate}`);

    if (!user1 || !user2 || !installation_id) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    // Fetch data for both users, passing the includePrivate flag
    const [user1Data, user2Data] = await Promise.all([fetchGitHubUserData(user1, installation_id), fetchGitHubUserData(user2, installation_id)]);

    console.log(`[user-compatibility] User1 (${user1}) repo count: ${user1Data.repositories?.length || 0}`);
    console.log(`[user-compatibility] User2 (${user2}) repo count: ${user2Data.repositories?.length || 0}`);

    // Calculate compatibility with the user's subscription tier
    let compatibilityResult = calculateUserCompatibility(user1Data, user2Data, userSubscription);

    // For pro/advanced users, enhance the compatibility result with AI insights
    if (hasPro) {
      console.log(`[user-compatibility] Enhancing compatibility analysis with AI for ${userSubscription} user`);
      compatibilityResult = await enhanceCompatibilityWithAI(user1Data, user2Data, compatibilityResult, userSubscription);
    }

    return NextResponse.json({
      user1: user1Data,
      user2: user2Data,
      compatibility: compatibilityResult,
      includedPrivateRepos: includePrivate,
      proUser: hasPro,
    });
  } catch (error) {
    console.error("Error in user-compatibility endpoint:", error);
    return NextResponse.json({ error: "Failed to calculate compatibility" }, { status: 500 });
  }
}
