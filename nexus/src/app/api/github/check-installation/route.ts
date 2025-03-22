import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = createClient();
  const { data, error } = await supabase.from("github_installations").select("id").eq("user_id", request.headers.get("x-user-id")).single();
  if (error) {
    console.error("Error checking installation ID:", error);
    return NextResponse.json({ error: "Error checking installation ID" }, { status: 500 });
  }
  return NextResponse.json({ installed: !!data });
}
