import { channelKind } from "@/lib/channelKinds";
import { createClient } from "@/utils/supabase/server";

// A chat channel's messages live in a chat linked by the channel's channel_id. A new channel has no chat yet, so make one.
async function chatFor(channelId: number) {
  const supabase = await createClient();
  const { data: ch } = await supabase.from("project_channels").select("id, channel_id, project_id").eq("id", channelId).maybeSingle();
  if (!ch) return channelId;
  let key = (ch as any).channel_id as string | null;
  if (!key) {
    key = `ch-${ch.id}`;
    await supabase.from("project_channels").update({ channel_id: key } as any).eq("id", ch.id);
  }
  const { data: chat } = await supabase.from("chats").select("id").eq("channel_id", key).maybeSingle();
  if (chat) return (chat as any).id as number;
  const now = new Date().toISOString();
  const { data: made } = await supabase.from("chats").insert({ type: "project_chat", project_id: (ch as any).project_id, channel_id: key, created_at: now, updated_at: now } as any).select("id").single();
  return ((made as any)?.id as number) ?? channelId;
}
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
  const kind = channelKind(type as string);
  const chatId = kind === "chat" && decodedId ? await chatFor(+decodedId) : 0;

  return (
    <div className="flex h-full flex-col">
      {kind === "chat" && <AllChats chat_id={chatId} />}
      {kind === "discussion" && <Discussion categoryID={+decodedId!} />}
      {kind === "kanban" && <Kanban channelID={+decodedId!} />}
      {type === "notes" && <Notes />}
      {type === "calendar" && <Calendar />}
      {kind === "sticky" && <StickyNotes channelID={+decodedId!} />}
    </div>
  );
}
