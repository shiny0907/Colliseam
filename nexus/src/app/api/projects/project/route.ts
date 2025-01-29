import { createClient } from "@/utils/supabase/server";
import { NextResponse, NextRequest } from "next/server";

export async function GET(request: NextRequest) {
    try {
        console.log(`GET request to ${request.nextUrl.pathname}`);
        const supabase = createClient();

        const searchParams = request.nextUrl.searchParams;
        const projectID = searchParams.get('projectID');
    
        if (!projectID) {
            return NextResponse.json({ error: "Project ID is required" }, { status: 400 });
        }
        const { data: projects, error } = await supabase
            .from("projects")
            .select("id, name")
            .eq("id", projectID)
            .order("created_at", { ascending: false });
            if (error) {
                return NextResponse.json({ error: error.message }, { status: 500 });
            };

            
        return NextResponse.json({ data: projects });
    } catch (error) {
        console.log("Error getting projects (api)", error);   
        return NextResponse.json({ error: "Failed to get projects" }, { status: 500 });
    }
}