import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { clearGithubCache, clearUserCache } from "@/lib/cache-utils";

export async function POST(req: Request) {
  try {
    // Get the current user
    const supabase = createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    
    if (userError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    
    // Parse the request body
    const body = await req.json();
    const { type, installationId } = body;
    
    // Determine which cache to clear
    if (type === "github") {
      const result = await clearGithubCache(user.id, installationId);
      return NextResponse.json(result);
    } else if (type === "all") {
      const result = await clearUserCache(user.id);
      return NextResponse.json(result);
    } else {
      return NextResponse.json({ error: "Invalid cache type" }, { status: 400 });
    }
  } catch (error) {
    console.error("Error clearing cache:", error);
    return NextResponse.json({ error: "Failed to clear cache" }, { status: 500 });
  }
}

// Allow this endpoint to be called from client-side code
export const dynamic = 'force-dynamic';
