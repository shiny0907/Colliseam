import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubUserData } from "@/lib/github";
import { calculateUserCompatibility } from "@/app/(main)/projects/quickfind/functions/compatibilityAlgorithm";

// Helper function to add CORS headers
function corsHeaders(response: NextResponse) {
  // Allow requests from any origin
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return response;
}

export async function OPTIONS(request: NextRequest) {
  // Handle CORS preflight requests
  return corsHeaders(new NextResponse(null, { status: 204 }));
}

export async function GET(request: NextRequest) {
  try {
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return corsHeaders(new NextResponse(null, { status: 200 }));
    }

    const { searchParams } = new URL(request.url);
    const user1 = searchParams.get("user1");
    const user2 = searchParams.get("user2");
    const installation_id = searchParams.get("installation_id");

    if (!user1 || !user2 || !installation_id) {
      return corsHeaders(
        NextResponse.json({ error: "Missing required parameters" }, { status: 400 })
      );
    }

    // Fetch data for both users
    const [user1Data, user2Data] = await Promise.all([fetchGitHubUserData(user1, installation_id), fetchGitHubUserData(user2, installation_id)]);

    // Calculate compatibility
    // @ts-expect-error
    const compatibilityResult = calculateUserCompatibility(user1Data, user2Data);

    return corsHeaders(
      NextResponse.json({
        user1: user1Data,
        user2: user2Data,
        compatibility: compatibilityResult,
      })
    );
  } catch (error) {
    console.error("Error calculating user compatibility:", error);
    return corsHeaders(
      NextResponse.json({ error: "Internal server error" }, { status: 500 })
    );
  }
}
