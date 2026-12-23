// A discussion channel: its threads with reply counts, who's talking and when it last moved.
import { createClient } from "@/utils/supabase/server";
import { slug } from "@/lib/slug";
import DiscussionList, { type Thread } from "./DiscussionList";

type Channel = { id: number; channel_id: string | null; channel_parent: number; project_id: number };

export default async function DiscussionBoard({ channel, base }: { channel: Channel; base: string }) {
  const supabase = await createClient();
  const key = channel.channel_id || `ch-${channel.id}`;
  const { data: ds } = await supabase.from("project_discussions").select("id, discussion_name, description, chat_relation, creator_id, created_at").eq("channel_parent", key);
  const rows = (ds || []) as any[];
  const chatIds = rows.map((d) => d.chat_relation).filter(Boolean);
  const { data: msgs } = chatIds.length ? await supabase.from("chat_messages").select("chat_id, sender_id, created_at").in("chat_id", chatIds) : { data: [] as any[] };
  const ids = [...new Set([...rows.map((d) => d.creator_id), ...(msgs || []).map((m: any) => m.sender_id)].filter(Boolean))];
  const { data: profiles } = ids.length ? await supabase.from("profiles").select("id, username, full_name, avatar_url").in("id", ids) : { data: [] as any[] };
  const P = new Map((profiles || []).map((p: any) => [p.id, p]));

  const threads: Thread[] = rows.map((d) => {
    const mine = (msgs || []).filter((m: any) => m.chat_id === d.chat_relation);
    const last = mine.reduce((t: string, m: any) => (m.created_at > t ? m.created_at : t), d.created_at);
    const who = [...new Set(mine.map((m: any) => m.sender_id))].map((id) => P.get(id)).filter(Boolean) as any[];
    const c: any = P.get(d.creator_id);
    return {
      id: d.id,
      name: d.discussion_name,
      description: d.description,
      href: `${base}/${slug(d.discussion_name)}?type=discussion&id=${btoa(String(d.chat_relation))}&c=${btoa(String(channel.id))}`,
      createdAt: d.created_at,
      lastAt: last,
      replies: mine.length,
      creator: c ? { name: c.full_name || c.username, username: c.username, avatar: c.avatar_url } : null,
      people: who.map((p) => ({ name: p.full_name || p.username, avatar: p.avatar_url })),
    };
  });

  return <DiscussionList threads={threads} channel={{ id: channel.id, key, categoryId: channel.channel_parent, projectId: channel.project_id, base }} />;
}
