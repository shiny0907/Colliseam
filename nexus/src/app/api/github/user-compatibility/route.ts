import { NextRequest, NextResponse } from "next/server";
import { fetchGitHubUserData } from "@/lib/github";
import { calculateUserCompatibility } from "@/app/(main)/projects/quickfind/functions/compatibilityAlgorithm";

export async function OPTIONS(request: NextRequest) {
  return new NextResponse(null, { status: 204 });
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const user1 = searchParams.get("user1");
    const user2 = searchParams.get("user2");
    const installation_id = searchParams.get("installation_id");

    if (!user1 || !user2 || !installation_id) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    // Fetch data for both users
    const [user1Data, user2Data] = await Promise.all([fetchGitHubUserData(user1, installation_id), fetchGitHubUserData(user2, installation_id)]);

    // Calculate compatibility
    // @ts-expect-error
    const compatibilityResult = calculateUserCompatibility(user1Data, user2Data);

    return NextResponse.json({
      user1: user1Data,
      user2: user2Data,
      compatibility: compatibilityResult,
    });
  } catch (error) {
    console.error("Error calculating user compatibility:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
