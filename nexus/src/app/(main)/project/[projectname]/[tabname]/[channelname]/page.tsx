import Kanban from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/kanban/Kanban";
import Discussion from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/Discussion";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import Notes from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/Notes";
import Calendar from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/Calendar";
import StickyNotes from "@/app/(main)/project/[projectname]/[tabname]/channelTypes/StickyNotes";

type Props = {
  params: Promise<{ projectname: string; tabname: string; channelname: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ChannelPage({ params, searchParams }: Props) {
  const { projectname, tabname, channelname } = await params;
  const { type, id } = await searchParams;
  const decodedId = id ? atob(id as string) : null;
  console.log("ID:", decodedId);
  console.log("Channel Type:", type);

  return (
    <div className="flex h-full flex-col">
      {type === "chat" && <AllChats chat_id={+decodedId!} />}
      {type === "Discussion" && <Discussion categoryID={+decodedId!} />}
      {type === "Kanban" && <Kanban channelID={+decodedId!} />}
      {type === "notes" && <Notes />}
      {type === "calendar" && <Calendar />}

      {type === "sticky notes" && <StickyNotes channelID={+decodedId!} />}
    </div>
  );
}
