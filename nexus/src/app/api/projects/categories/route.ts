import { createClient } from "@/utils/supabase/server";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    try {
        const supabase = createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) {
            return NextResponse.json({ error: userError }, { status: 500 });
        };

        const { projectName, projectID, categoryName } = await request.json();
        const { data: category, error: categoryError } = await supabase
            .from("project_categories")
            .insert({ 
                creator: user?.id,
                project_name: projectName, 
                project_id: projectID,
                category_name: categoryName, 
            })
            .select()
            .single();
        if (categoryError) {
            return NextResponse.json({ error: categoryError }, { status: 500 });
        };

        return NextResponse.json({ data: category });
    } catch (error) {
        console.log("Error creating project category (api)", error);   
        return NextResponse.json({ error: "Failed to create project category" }, { status: 500 });
    }
}