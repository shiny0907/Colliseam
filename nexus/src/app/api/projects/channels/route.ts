import { createClient } from "@/utils/supabase/server";
import { NextResponse, NextRequest } from "next/server";


export async function POST(request: NextRequest) {
    try {
        console.log(`POST request to ${request.nextUrl.pathname}`);
        const supabase = createClient();
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        if (userError) {
            return NextResponse.json({ error: userError }, { status: 500 });
        };

        const { projectID, channelName, channelType, categoryID } = await request.json();
        console.log('Project ID:', projectID);
        console.log('Channel Name:', channelName);
        console.log('Channel Type:', channelType);
        console.log('Category ID:', categoryID);
        // console.log('Discussion Name:', discussionName);
        const projectResponse = await fetch(`${request.nextUrl.origin}/api/projects/project?projectID=${projectID}`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
            },
        });

        const projectData = await projectResponse.json();

        console.log("Project data recieved", projectData)
        console.log("Project name from data recieved", projectData.data[0].name)

        const { data: channel, error: channelError } = await supabase
        .from("project_channels")
        .insert({
          project_name: projectData.data[0].name,
          project_id: projectID,
          channel_name: channelName,
          channel_type: channelType,
          creator: user?.id,
          channel_parent: categoryID
        })
        .select()
        .single();

        // if(channelType === "Discussion") {
        //     const discussionResponse = await fetch(`${request.nextUrl.origin}/api/discussions?discussionName=${discussionName}&categoryID=${categoryID}&projectID=${projectID}&channelID=${channel?.channel_id}&userID=${user?.id}&channelUUID=${channel?.channel_id}&description=${discussionName + " description"}`, {
        //         method: 'POST',
        //         headers: {
        //             'Content-Type': 'application/json',
        //         },
        //     });
        //     if (!discussionResponse.ok) {
        //         return NextResponse.json({ error: 'Failed to create a discussion (channels api)' }, { status: 500 });
        //     }
        //     console.log('Discussion created:', discussionResponse.json());
        // }

        console.log("Channel created:", channel)

      if (channelError) {
        return NextResponse.json({ error: channelError }, { status: 500 });
      };
      return NextResponse.json({ data: channel });
    } catch (error) {
        console.log("Error creating channel (api)", error);   
        return NextResponse.json({ error: "Failed to create channel" }, { status: 500 });
    }
}