import { createClient } from "@/utils/supabase/server";
import { NextResponse, NextRequest } from "next/server";


export async function POST(request: NextRequest) {
    try {
        console.log(`POST request to ${request.nextUrl.pathname}`);
        const supabase = createClient();

        // const { type="direct_message", project_id, channel_id, discussion_parent } = await request.json();
        const searchParams = request.nextUrl.searchParams;
        const type = searchParams.get('type');
        const project_id = searchParams.get('project_id');
        const channel_id = searchParams.get('channel_id');
        const discussion_parent = searchParams.get('discussion_parent');

        if (!type || !project_id || !channel_id || !discussion_parent) {
            return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
        }

        const { data: chatData, error: chatError } = await supabase
        .from("chats")
        // @ts-ignore
        .insert([{ 
            type: type,
            project_id: Number(project_id),
            channel_id: Number(channel_id),
            discussion_parent: Number(discussion_parent)
        }])
        .select()
        .single();
        if (chatError) throw chatError;

        return NextResponse.json({ data: chatData });
    } catch (error) {
        console.log("Error creating chat (api)", error);   
        return NextResponse.json({ error: "Failed to create chat" }, { status: 500 });
    }
}