// One discussion thread: the question that started it, then the replies, under a header that leads
// back to the channel's list.
import type { Metadata } from "next";
import { formatDistanceToNowStrict } from "date-fns";
import { createClient } from "@/utils/supabase/server";
import { channelInfo, projectMembers } from "@/lib/workspace";
import AllChats from "@/app/(main)/(chat)/components/AllChats";
import ChannelFrame from "../../components/ChannelFrame";
import { Avatar, avatarUrl } from "@/ui/ds";

type Props = {
  params: Promise<{ projectname: string; tabname: string; channelname: string; discussionname: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { discussionname } = await params;
  return { title: `Colliseam | ${decodeURIComponent(discussionname).replace(/-/g, " ")}` };
}

export default async function DiscussionThread({ params, searchParams }: Props) {
  const { projectname, tabname, channelname } = await params;
  const { id, c } = await searchParams;
  const chatId = id ? Number(atob(id as string)) : 0;
  const supabase = await createClient();
  const { data: d }: { data: any } = await supabase.from("project_discussions").select("*").eq("chat_relation", chatId).maybeSingle();

  let channel = c ? await channelInfo(Number(atob(c as string))) : null;
  if (!channel && d?.channel_parent) {
    const { data: ch } = await supabase.from("project_channels").select("id").eq("channel_id", d.channel_parent).maybeSingle();
    if (ch) channel = await channelInfo((ch as any).id);
  }
  if (!d || !channel) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
        <p className="ds-h3">This discussion isn&apos;t here anymore</p>
        <p className="ds-meta">It may have been deleted. Pick a channel from the list.</p>
      </div>
    );
  }
  const members = await projectMembers(channel.project_id);
  const { data: creator }: { data: any } = await supabase.from("profiles").select("username, full_name, avatar_url").eq("id", d.creator_id).maybeSingle();
  const back = `/project/${projectname}/${tabname}/${channelname}?type=${encodeURIComponent(channel.channel_type)}&id=${btoa(String(channel.id))}`;

  return (
    <ChannelFrame
      kind="discussion"
      name={d.discussion_name}
      note={`in ${channel.channel_name}`}
      back={{ href: back, label: `Back to ${channel.channel_name}` }}
      members={members}
      projectId={channel.project_id}
      projectName={channel.project_name}
    >
      <div className="shrink-0 border-b border-blackLighter px-5 py-4">
        <div className="flex max-w-3xl gap-3">
          <Avatar src={avatarUrl(creator?.avatar_url)} size="md" />
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-sm text-white/50">
              <b className="font-semibold text-white">{creator?.full_name || creator?.username || "Someone"}</b> started this {Date.now() - +new Date(d.created_at) < 60_000 ? "just now" : formatDistanceToNowStrict(new Date(d.created_at), { addSuffix: true })}
            </p>
            {d.description && <p className="whitespace-pre-wrap text-[15px] leading-6 text-white/85">{d.description}</p>}
          </div>
        </div>
      </div>
      <AllChats chat_id={chatId} isDiscussion bare />
    </ChannelFrame>
  );
}
