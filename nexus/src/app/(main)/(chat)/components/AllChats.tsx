import ChatInput from "./ChatInput";
import ChatMessages from "./ChatMessages";
import { createClient } from "@/utils/supabase/server";

export default async function AllChats({ chat_id, isDiscussion }: { chat_id: number; isDiscussion: boolean }) {
  console.log("Chat ID:", chat_id);
  const supabase = createClient();

  // Get chat details with conditional foreign key selection
  const { data: chat } = await supabase
    .from("chats")
    .select(isDiscussion ? "*, project_discussions!chats_discussion_parent_fkey(discussion_name)" : "*")
    .eq("id", chat_id)
    .single();
  console.log("Chat details:", chat);

  if (!chat) {
    return <div className="text-white">Chat not found</div>;
  }

  // Get chat name based on type
  let chatName = "";
  // @ts-expect-error
  if (chat.type === "discussion") {
    // @ts-expect-error

    chatName = chat.project_discussions?.discussion_name || "Discussion";
  } else {
    // For direct messages, get participants' usernames
    // @ts-expect-error
    const { data: profiles } = await supabase.from("profiles").select("username").in("id", chat.participants);

    chatName = profiles?.map((p) => p.username).join(", ") || "Chat";
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <nav className="flex shrink-0 justify-between border-b border-white/10 px-5 py-[1.27rem] text-white">
        <h1 className="text-lg font-bold text-white">{chatName}</h1>
      </nav>

      <ChatMessages chat_id={chat_id} />
      <ChatInput chat_id={chat_id} />
    </div>
  );
}
