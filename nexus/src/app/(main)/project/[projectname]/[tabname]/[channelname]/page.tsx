import Kanban from "../channelTypes/Kanban";
import Discussion from "../channelTypes/Discussion";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import Notes from "../channelTypes/Notes";
import Calendar from "../channelTypes/Calendar";
import StickyNotes from "../channelTypes/StickyNotes";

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
      {/* @ts-expect-error */}
      {type === "chat" && <AllChats chat_id={decodedId} />}
      {type === "discussion" && <Discussion categoryID={decodedId!} />}
      {/* @ts-expect-error */}
      {type === "kanban" && <Kanban prjName={projectname} category={tabname} chName={channelname} />}
      {type === "notes" && <Notes />}
      {type === "calendar" && <Calendar />}
      {/* @ts-expect-error */}
      {type === "sticky notes" && <StickyNotes channelID={decodedId} />}
    </div>
  );
}
