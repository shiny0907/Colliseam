import Link from "next/link";
import { ArrowLeft, Hash } from "lucide-react";
import ChatInput from "./ChatInput";
import ChatMessages from "./ChatMessages";
import { createClient } from "@/utils/supabase/server";
import { avatarUrl } from "@/ui/ds";
import { PresenceAvatar, PresenceLine } from "./PresenceBits";
import GroupMenu from "./GroupMenu";
import { BlockMenu } from "@/ui/ds/Block";

type Person = { id: string; username: string; full_name?: string; avatar_url?: string; aboutme?: { title?: string } };

// bare: no header of its own (a project channel puts its own header on top)
export default async function AllChats({ chat_id, isDiscussion, bare }: { chat_id: number; isDiscussion?: boolean; bare?: boolean }) {
  const supabase = await createClient();

  const { data: theChat }: { data: any } = isDiscussion
    ? await supabase.from("chats").select("*, project_discussions!chats_discussion_parent_fkey(discussion_name)").eq("id", chat_id).single()
    : await supabase.from("chats").select("*").eq("id", chat_id).single();

  if (!theChat) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-white">
        <h1 className="ds-h2">Chat not found</h1>
        <p className="text-sm text-white/60">It may have been deleted, or you are not in it anymore.</p>
        {!isDiscussion && (
          <Link href="/messages" className="ds-btn ds-btn-tertiary mt-2">
            Back to messages
          </Link>
        )}
      </div>
    );
  }

  const isDM = theChat.type === "direct_message";
  let others: Person[] = [];
  if (theChat.type !== "discussion") {
    const { data: participantsData } = await supabase
      .from("chat_participants")
      .select("user_id, profiles!chat_participants_user_id_fkey(id, username, full_name, avatar_url, aboutme)")
      .eq("chat_id", chat_id);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    others = (participantsData || []).filter((p: any) => p.user_id !== user?.id).map((p: any) => p.profiles).filter(Boolean);
  }

  const first = others[0];
  // their last message here stands in for "last seen" (the database has no last-seen time)
  let lastMessageAt: string | null = null;
  if (isDM && first) {
    const { data: last } = await supabase.from("chat_messages").select("created_at").eq("chat_id", chat_id).eq("sender_id", first.id).order("created_at", { ascending: false }).limit(1);
    lastMessageAt = last?.[0]?.created_at || null;
  }
  // a block either way closes the DM: the history stays, the box goes
  let blocked: "you" | "them" | null = null;
  if (isDM && first) {
    const {
      data: { user: viewer },
    } = await supabase.auth.getUser();
    if (viewer) {
      const { data: b } = await supabase.from("user_blocks").select("blocker_id").in("blocker_id", [viewer.id, first.id]).in("blocked_id", [viewer.id, first.id]);
      const rows = (b as any[]) || [];
      blocked = rows.some((r) => r.blocker_id === viewer.id) ? "you" : rows.length ? "them" : null;
    }
  }
  const title =
    theChat.type === "discussion"
      ? theChat.project_discussions?.discussion_name || "Discussion"
      : isDM
        ? first?.full_name || first?.username || "Chat"
        : theChat.name || others.map((p) => (p.full_name || p.username).split(" ")[0]).join(", ") || "Group chat";
  const subtitle =
    theChat.type === "discussion"
      ? "Discussion"
      : isDM
        ? first?.aboutme?.title || (first ? `@${first.username}` : "")
        : others.length > 3
          ? `You, ${others.slice(0, 3).map((p) => (p.full_name || p.username).split(" ")[0]).join(", ")} and ${others.length - 3} more`
          : `You, ${others.map((p) => (p.full_name || p.username).split(" ")[0]).join(", ")}`;

  return (
    <div className={`flex h-full min-h-0 flex-col overflow-hidden bg-black ${isDiscussion || bare ? "" : "chat-fullscreen"}`}>
      {/* Figma: name with role under it, actions on the right */}
      {!bare && (
      <header className="flex h-[72px] shrink-0 items-center gap-3 border-b border-blackLighter px-3 text-white md:px-6">
        {!isDiscussion && (
          <Link href="/messages" className="ds-icon-btn md:hidden" aria-label="Back to messages">
            <ArrowLeft className="size-5" strokeWidth={1.75} />
          </Link>
        )}
        {theChat.type === "discussion" ? (
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blackLight text-white/70">
            <Hash className="size-5" strokeWidth={1.75} />
          </span>
        ) : isDM ? (
          <Link href={`/profile/${first?.username}`} className="shrink-0">
            <PresenceAvatar userId={first?.id} src={avatarUrl(first?.avatar_url)} />
          </Link>
        ) : (
          <div className="relative size-10 shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatarUrl(others[0]?.avatar_url)} alt="" className="absolute left-0 top-0 size-7 rounded-full object-cover" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={avatarUrl(others[1]?.avatar_url)} alt="" className="absolute bottom-0 right-0 size-7 rounded-full border-2 border-black object-cover" />
          </div>
        )}
        <div className="min-w-0 flex-1">
          {isDM ? (
            <Link href={`/profile/${first?.username}`} className="block truncate text-base font-bold leading-6 hover:underline">
              {title}
            </Link>
          ) : (
            <h1 className="truncate text-base font-bold leading-6">{title}</h1>
          )}
          {isDM ? <PresenceLine userId={first?.id} detail={subtitle} lastMessageAt={lastMessageAt} /> : <p className="truncate text-sm text-white/60">{subtitle}</p>}
        </div>
        {isDM && first && <BlockMenu person={first} />}
        {theChat.type === "group" && <GroupMenu chatId={chat_id} name={theChat.name || null} memberIds={others.map((p) => p.id)} />}
      </header>
      )}

      <ChatMessages chat_id={chat_id} />
      <ChatInput chat_id={chat_id} blocked={blocked ? (blocked === "you" ? `You blocked ${(first?.full_name || first?.username || "").split(" ")[0]}. Unblock them from their profile to message again.` : "You can't message this person.") : undefined} where={isDM ? "a message" : theChat.type === "discussion" ? "a discussion" : theChat.type === "group" ? title || "a group chat" : "a chat"} />
    </div>
  );
}
