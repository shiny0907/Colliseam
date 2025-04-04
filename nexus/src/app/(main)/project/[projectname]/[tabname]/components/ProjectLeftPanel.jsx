import { createClient } from "@/utils/supabase/server";
import { headers } from "next/headers";
import Calender from "../../../../../../../public/icons/project-calendar.svg";
import Feed from "../../../../../../../public/icons/project-feed.svg";
import Dashboard from "../../../../../../../public/icons/project-dashboard.svg";
import Announcement from "../../../../../../../public/icons/project-announcements.svg";
import chat from "../../../../../../../public/icons/project-chat.svg";
import kanban from "../../../../../../../public/icons/project-kanban.svg";
import discussion from "../../../../../../../public/icons/project-discussion.svg";
import speaker from "../../../../../../../public/icons/project-speaker.svg";
import stickynotes from "../../../../../../../public/icons/project-stickynotes.svg";

import ProjectLeftPanelClient from "./ProjectLeftPanelClient";

export default async function ProjectLeftPanel() {
  const supabase = await createClient();
  const headerList = await headers();

  // Debug logs for headers
  let pathname = headerList.get("x-current-path");
  console.log("project left panel pathname", pathname);
  // console.log("ProjectLeftPanel - Pathname from headers:", pathname);

  if (!pathname) {
    console.error("ProjectLeftPanel - No pathname found in headers");
    return null;
  }

  let segments = pathname.split("/").filter(Boolean) || [];
  // console.log("ProjectLeftPanel - Path segments:", segments);

  if (segments.length < 3) {
    console.error("ProjectLeftPanel - Invalid path structure:", segments);
    return null;
  }

  let projectName = segments[1]; // Adjusted index since we're filtering empty segments
  // console.log("ProjectLeftPanel - Project name:", projectName);

  let isLoaded = false;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();
  if (userError) {
    console.error(userError);
    return null;
  }

  // Fetch project info
  const { data: projectInfo, error: projectError } = await supabase.from("projects").select("*").eq("name", projectName).single();

  if (projectError) {
    console.error(projectError);
    return null;
  }

  const { data: categories, error: categoriesError } = await supabase.from("project_categories").select("*").eq("project_id", projectInfo?.id);
  if (categoriesError) {
    console.error(categoriesError);
    return null;
  }
  // console.log("Categories Info:", categories);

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
  // console.log(channelsInfo);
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

  const { data: projectMembers, error: projectMembersError } = await supabase
    .from("project_members")
    .select("user_id, role")
    .eq("project_name", projectName);
  if (projectMembersError) {
    throw projectMembersError;
  }
  let userRole = "member";

  projectMembers.forEach((member) => {
    // console.log("Member:", member);
    if (member.user_id === user.id) {
      userRole = member.role;
      // console.log("User Role:", userRole);
    }
  });

  // console.log("User Role:", userRole);

  // console.log("Project Members:", projectMembers);

  isLoaded = true;

  const staticLinks = [
    {
      name: "Dashboard",
      url: "Dashboard",
      icon: Dashboard,
      key: "dashboard",
    },
    {
      name: "Announcement",
      url: "Announcement",
      icon: Announcement,
      key: "announcement",
    },
    {
      name: "Project Feed",
      url: "Feed",
      icon: Feed,
      key: "feed",
    },
    {
      name: "Calendar",
      url: "Calendar",
      icon: Calender,
      key: "calendar",
    },
  ];

  return (
    <div className="top-0 h-screen">
      <ProjectLeftPanelClient
        projectInfo={projectInfo}
        categoriesInfo={categories}
        channelsInfo={channelsInfo}
        userRole={userRole}
        staticLinks={staticLinks}
        icons={{
          chat: chat,
          kanban: kanban,
          discussion: discussion,
          speaker: speaker,
          stickynotes: stickynotes,
          Dashboard: Dashboard,
        }}
        discussionsInfo={discussionChannelsData}
        loaded={isLoaded}
      />
    </div>
  );
}
