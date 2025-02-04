import Voice from "../channelTypes/Voicechat";
import Kanban from "../channelTypes/Kanban";
import Discussion from "../channelTypes/Discussion";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import Notes from "../channelTypes/Notes";
import Calendar from "../channelTypes/Calendar";
import StickyNotes from "../channelTypes/StickyNotes";

export default async function ChannelPage({ params, searchParams }) {
  const projectName = params.projectname;
  const categoryName = params.tabname;
  const channelName = params.channelname.replace(/%20/g, " ");
  const type = searchParams?.type?.toLowerCase();
  const encodedId = searchParams?.id;
  const decodedId = encodedId ? atob(encodedId) : null;

  // console.log("Channel Parent:", decodedId);
  // /project/[projectname]/[categoryname]/[channelname]/
  // /project/[projectname]/[categoryname]/[channelname]/[discussionname]?id=
  // /project/[projectname]/[categoryname]/[channelname]/[chatname]?id=
  return (
    <div className="flex h-full flex-col">
      {type === "chat" && <AllChats chat_id={decodedId} />}
      {type === "voice chat" && <Voice prjName={projectName} category={categoryName} chName={channelName} />}
      {type === "discussion" && <Discussion channelID={decodedId} />}
      {type === "kanban board" && <Kanban prjName={projectName} category={categoryName} chName={channelName} />}
      {type === "notes" && <Notes />}
      {type === "calendar" && <Calendar />}
      {type === "sticky notes" && <StickyNotes />}
    </div>
  );
}
