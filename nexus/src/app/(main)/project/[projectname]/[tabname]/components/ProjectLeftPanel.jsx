import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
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
  revalidatePath(`${pathname}`, "page");

  let segments = pathname.split("/") || [];
  let projectName = segments[2];
  let isLoaded = false;

  // Fetch project info
  const { data: projectInfo, error: projectError } = await supabase.from("projects").select("*").eq("name", projectName).single();

  if (projectError) {
    console.error(projectError);
    return null;
  }

  // Fetch channels info with associated chats
  const { data: channelsInfo, error: channelsError } = await supabase
    .from("project_channels")
    .select(
      `
      *,
      project_categories!project_channels_channel_parent_fkey(*),
      chats!chats_channel_id_fkey(id)
    `,
    )
    .eq("project_name", projectName);

  if (channelsError) {
    console.error(channelsError);
    return null;
  }
  // console.log("Channels Info:", channelsInfo);

  // Fetch discussions with associated chats
  const { data: discussionChannels, error: discussionChannelsError } = await supabase
    .from("project_discussions")
    .select(
      `
      *,
      chats!chats_discussion_parent_fkey(id)
    `,
    )
    .eq("project_id", projectInfo.id);

  if (discussionChannelsError) {
    console.error(discussionChannelsError);
    return null;
  }

  const discussionChannelsData = discussionChannels || [];
  // console.log("Discussion Channels Data", discussionChannelsData);
  isLoaded = true;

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
  ];

  return (
    <ProjectLeftPanelClient
      projectInfo={projectInfo}
      channelsInfo={channelsInfo}
      staticLinks={staticLinks}
      icons={{ chat, kanban, discussion, speaker }}
      discussionsInfo={discussionChannelsData}
      loaded={isLoaded}
    />
  );
}
