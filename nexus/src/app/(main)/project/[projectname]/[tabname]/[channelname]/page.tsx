import { createClient } from "@/utils/supabase/server";
import { channelKind } from "@/lib/channelKinds";
import { channelInfo, projectMembers } from "@/lib/workspace";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import Kanban from "../channelTypes/kanban/Kanban";
import StickyNotes from "../channelTypes/StickyNotes";
import DiscussionBoard from "../channelTypes/discussion/DiscussionBoard";
import ChannelFrame, { type SharedLink } from "../components/ChannelFrame";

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

// links people pasted in a chat, newest first
async function chatLinks(chatId: number, names: Map<string, string>): Promise<SharedLink[]> {
  const supabase = await createClient();
  const { data } = await supabase.from("chat_messages").select("content, sender_id, created_at").eq("chat_id", chatId);
  return ((data || []) as any[])
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
    .flatMap((m) => (String(m.content || "").match(/https?:\/\/[^\s)<>"]+/g) || []).map((url) => ({ url, by: names.get(m.sender_id) || null, at: m.created_at })));
}

type Props = {
  params: Promise<{ projectname: string; tabname: string; channelname: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ChannelPage({ params, searchParams }: Props) {
  const { projectname, tabname, channelname } = await params;
  const { type, id } = await searchParams;
  const channelId = id ? Number(atob(id as string)) : 0;
  const kind = channelKind(type as string);
  if (kind === "sticky") return <StickyNotes channelID={channelId} />;

  const channel = channelId ? await channelInfo(channelId) : null;
  if (!channel) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
        <p className="ds-h3">This channel isn&apos;t here anymore</p>
        <p className="ds-meta">It may have been deleted or renamed. Pick another channel from the list.</p>
      </div>
    );
  }
  const members = await projectMembers(channel.project_id);
  const frame = { kind, name: channel.channel_name, channel: { id: channel.id, type: channel.channel_type, description: channel.description }, members, projectId: channel.project_id, projectName: channel.project_name };

  if (kind === "chat") {
    const chatId = await chatFor(channelId);
    const links = await chatLinks(chatId, new Map(members.map((m) => [m.id, m.full_name || m.username])));
    return (
      <ChannelFrame {...frame} links={links}>
        <AllChats chat_id={chatId} bare />
      </ChannelFrame>
    );
  }
  if (kind === "discussion") {
    return (
      <ChannelFrame {...frame}>
        <DiscussionBoard channel={channel} base={`/project/${projectname}/${tabname}/${channelname}`} />
      </ChannelFrame>
    );
  }
  return (
    <ChannelFrame {...frame}>
      <Kanban channelID={channelId} />
    </ChannelFrame>
  );
}
