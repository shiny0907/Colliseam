import { createClient } from "@/utils/supabase/server";
import { channelInfo, projectMembers } from "@/lib/workspace";
import type { StickyNote } from "@/lib/store/zustand/stickynotes";
import StickyBoard from "./stickynotes/StickyBoard";

export default async function StickyNotes({ channelID }: { channelID: number }) {
  const supabase = await createClient();
  const [{ data: notes, error }, channel] = await Promise.all([supabase.from("project_stickynotes").select("*").eq("channel_parent", channelID).order("id"), channelInfo(channelID)]);
  if (error || !channel) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-1 px-6 text-center">
        <p className="ds-h3">Couldn't open this board</p>
        <p className="ds-meta">It may have been deleted. Pick another channel from the list.</p>
      </div>
    );
  }
  const members = await projectMembers(channel.project_id);
  return (
    <StickyBoard
      channel={{ id: channel.id, name: channel.channel_name, type: channel.channel_type, description: channel.description, projectId: channel.project_id, projectName: channel.project_name }}
      notes={(notes || []) as StickyNote[]}
      members={members}
    />
  );
}
