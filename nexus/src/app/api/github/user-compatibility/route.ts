import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubUserData } from "@/lib/github";
import { calculateUserCompatibility } from "@/app/(main)/projects/quickfind/functions/compatibilityAlgorithm";

export async function GET(request: NextRequest) {
  try {
    // Handle CORS preflight requests
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, {
        status: 200,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      });
    }

    const { searchParams } = new URL(request.url);
    const user1 = searchParams.get("user1");
    const user2 = searchParams.get("user2");
    const installation_id = searchParams.get("installation_id");

    if (!user1 || !user2 || !installation_id) {
      return NextResponse.json({ error: "Missing required parameters" }, { 
        status: 400,
        headers: {
          'Access-Control-Allow-Origin': '*',
        },
      });
    }

    // Fetch data for both users
    const [user1Data, user2Data] = await Promise.all([fetchGitHubUserData(user1, installation_id), fetchGitHubUserData(user2, installation_id)]);

    // Calculate compatibility
    // @ts-expect-error
    const compatibilityResult = calculateUserCompatibility(user1Data, user2Data);

    const response = NextResponse.json({
      user1: user1Data,
      user2: user2Data,
      compatibility: compatibilityResult,
    });

    // Add CORS headers to the response
    response.headers.set('Access-Control-Allow-Origin', '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    return response;
  } catch (error) {
    console.error("Error calculating user compatibility:", error);
    const errorResponse = NextResponse.json({ error: "Internal server error" }, { status: 500 });
    
    // Add CORS headers to error responses too
    errorResponse.headers.set('Access-Control-Allow-Origin', '*');
    
    return errorResponse;
  }
}
