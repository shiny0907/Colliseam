import { createClient } from "@/utils/supabase/server";
import { NextResponse, NextRequest } from "next/server";

export async function POST(request: NextRequest) {
    try {
        console.log(`POST request to ${request.nextUrl.pathname}`);
        const supabase = createClient();

        // const { discussionName, categoryParent, projectID, channelID, userID } = await request.json();
        const searchParams = request.nextUrl.searchParams;
        const discussionName = searchParams.get('discussionName');
        const categoryParent = searchParams.get('categoryParent');
        const projectID = searchParams.get('projectID');
        const channelID = searchParams.get('channelID');
        const userID = searchParams.get('userID');

        console.log("*********************************")
        console.log("Discussion API called")
        console.log('Discussion name:', discussionName);
        console.log('Category parent:', categoryParent);
        console.log('Project ID:', projectID);
        console.log('Channel ID:', channelID);
        console.log('User ID:', userID);

        const projectResponse = await fetch(`${request.nextUrl.origin}/api/projects/project?projectID=${projectID}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        // if (!projectResponse.ok) {
        //     return NextResponse.json({ error: 'Failed to fetch project details' }, { status: 500 });
        // }

        const projectData = await projectResponse.json();
        console.log("Project data recieved in discussion api", projectData)
        const { data: discussion, error: discussionError } = await supabase
        .from("project_discussions")
        .insert([{
            creator_id: userID,
            project_id: Number(projectData.data.id),
            discussion_name: discussionName,
            channel_parent: channelID,
            description: "",
            chat_relation: 0,
            category_parent: Number(categoryParent)
        }])
        .select()
        .single();
        if (discussionError) {
            console.log("Discussion error", discussionError)
            return NextResponse.json({ error: discussionError }, { status: 500 });
        };
        console.log("Project discussion created. Now creating chat...")

        const chatResponse = await fetch(`${request.nextUrl.origin}/api/communication/chats?type=discussion&project_id=${Number(projectData.data.id)}&channel_id=${channelID}&discussion_parent=${discussion.id}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ type: "discussion", project_id: Number(projectData.data.id), channel_id: channelID, discussion_parent: discussion.id }),
        });

        // if (!chatResponse.ok) {
        //     return NextResponse.json({ error: "Failed to create chat" }, { status: 500 });
        // }

        const chatData = await chatResponse.json();

        const { data: discussionData, error: discussionErrors } = await supabase
        .from("project_discussions")
        .update({
            chat_relation: chatData.id
        })
        .eq("id", discussion.id)
        .select()
        .single();
        if (discussionErrors) {
            return NextResponse.json({ error: discussionErrors }, { status: 500 });
        };

        return NextResponse.json({ data: discussionData });
    } catch (error) {
        console.log("Error getting project (api)", error);   
        return NextResponse.json({ error: "Failed to get project" }, { status: 500 });
    }
}