import { createClient } from "@/utils/supabase/server";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const supabase = createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) {
            return NextResponse.json({ error: userError }, { status: 500 })
        };

        const { project_id, kanban } = await request.json();
        
    } catch (error) {
        console.error("Error creating project kanban (api)", error)
        return NextResponse.json({ error: "Failed to create project kanban" }, { status: 500 })
    }
}