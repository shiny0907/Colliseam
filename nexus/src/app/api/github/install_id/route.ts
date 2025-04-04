import { NextResponse, NextRequest } from "next/server";

import { createClient } from "@/utils/supabase/server";

export async function GET(req: Request) {
  try {
    const supabase = await createClient();

    const { searchParams } = new URL(req.url);
    const user_id = searchParams.get("user_id");
    console.log("User ID from GET:", user_id);

    const { data, error } = await supabase.from("github_installations").select("*").eq("user_id", user_id!).single();
    console.log("Data from GET:", data, error);
    if (error) {
      console.error("Error getting github installation id (projects/quickfind API):", error.message);
      return NextResponse.json({ error: `Failed to get installation id (api): ${error.message}` }, { status: 500 });
    }

    return NextResponse.json({ message: "Already installed", data: data, installation_id: data?.installation_id }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: `Failed to get installation id (api): ${error}` }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { installation_id, github_username, user_id } = await req.json();
    console.log("Installation ID:", installation_id);
    console.log("Github Username:", github_username);
    console.log("User ID:", user_id);

    const supabase = await createClient();
    const { error } = await supabase.from("github_installations").insert([
      {
        installation_id: installation_id,
        github_username: github_username,
        user_id: user_id,
      },
    ]);

    if (error) {
      console.error("Error storing installation id (projects/quickfind API):", error.message);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ message: "Installation ID stored successfully" }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: `Failed to store installation id (api): ${error}` }, { status: 500 });
  }
}
