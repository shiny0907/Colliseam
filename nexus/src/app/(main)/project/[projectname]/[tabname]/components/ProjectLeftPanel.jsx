import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getChannelTable, getAllProjectChannels } from "@/utils/processes/channelFunctions";
import Calender from "../../../../../../../public/icons/project-calendar.svg";
import Feed from "../../../../../../../public/icons/project-feed.svg";
import Dashboard from "../../../../../../../public/icons/project-dashboard.svg";
import Announcement from "../../../../../../../public/icons/project-announcements.svg";
import chat from "../../../../../../../public/icons/project-chat.svg";
import kanban from "../../../../../../../public/icons/project-kanban.svg";
import discussion from "../../../../../../../public/icons/project-discussion.svg";
import speaker from "../../../../../../../public/icons/project-speaker.svg";

import ProjectLeftPanelClient from "./ProjectLeftPanelClient";

export default async function ProjectLeftPanel() {
    const supabase = createClient();
    const headerList = headers();
    let pathname = headerList.get("x-current-path");
    console.log("Pathname", pathname);
    // revalidatePath(`${pathname}`, 'page')

    let isLoading = true;

    // Get current path segments
    let segments = pathname.split("/") || [];
    let projectName = segments[2];

    // Fetch project info
    const { data: projectInfo, error: projectError } = await supabase.from("projects").select("*").eq("name", projectName).single();

    if (projectError) {
        console.error(projectError);
        return null;
    }

    // Fetch channels info
    const { data: channelsInfo, error: channelsError } = await supabase.from("project_channels").select("*").eq("project_name", projectName);

    if (channelsError) {
        console.error(channelsError);
        return null;
    }

    const { data: discussionChannels, error: discussionChannelsError } = await supabase
        .from("project_discussions")
        .select("*")
        .eq("projectName", projectName);

    const discussionChannelsData = discussionChannels || [];

    if (discussionChannelsError) {
        console.error(discussionChannelsError);
        return null;
    }

    if (projectInfo && channelsInfo && discussionChannelsData) {
        isLoading = false;
    }

    const staticLinks = [
        {
            name: "Dashboard",
            url: "Dashboard",
            icon: Dashboard,
        },
        {
            name: "Announcement",
            url: "Announcement",
            icon: Announcement,
        },
        {
            name: "Project Feed",
            url: "Feed",
            icon: Feed,
        },
        {
            name: "Calendar",
            url: "Calendar",
            icon: Calender,
        },
        // {
        //   name: "Chat",
        //   url: "Chat",
        //   icon: chat
        // }
    ];

    const channelsLastUpdated = channelsInfo?.[channelsInfo.length - 1]?.lastUpdated;
    console.log("Channel Last Updated:", channelsLastUpdated);

    async function checkIfChannelsUpdated() {
        "use server";
        const checkChannel = await getAllProjectChannels(projectName);
        // console.log("Check channel", checkChannel)
        const mostRecentUpdate = checkChannel.reduce((prev, current) => {
            return prev.id > current.id ? prev : current;
        }).lastUpdated;
        console.log("Most Recent Update:", mostRecentUpdate);

        const didChange = channelsLastUpdated !== mostRecentUpdate;

        console.log("didChange?", didChange);
    }

    return (
        <ProjectLeftPanelClient
            projectInfo={projectInfo}
            channelsInfo={channelsInfo}
            staticLinks={staticLinks}
            icons={{ chat, kanban, discussion, speaker }}
            discussionsInfo={discussionChannelsData}
            loaded={!isLoading}
        />
    );
}
