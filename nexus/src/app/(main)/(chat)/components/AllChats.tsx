import ChatInput from "./ChatInput";
import ChatMessages from "./ChatMessages";
import { createClient } from "@/utils/supabase/server";

export default async function AllChats({ chat_id, isDiscussion }: { chat_id: number; isDiscussion?: boolean }) {
  const supabase = await createClient();
  console.log("Chat ID: ", chat_id);
  // Get chat details with conditional foreign key selection
  let theChat: any = [];
  if (isDiscussion) {
    const { data: chat } = await supabase
      .from("chats")
      .select("*, project_discussions!chats_discussion_parent_fkey(discussion_name)")
      .eq("id", chat_id)
      .single();
    theChat = chat;
    console.log("Chat: ", theChat);
  } else {
    const { data: chat } = await supabase.from("chats").select("*").eq("id", chat_id).single();
    theChat = chat;
  }

  // console.log("Chat: ", chat);

  if (!theChat) {
    return <div className="flex h-full w-full flex-col items-center justify-center text-3xl font-bold text-white">Chat not found</div>;
  }

  // Get chat name based on type
  let chatName = "";
  if (theChat.type === "discussion") {
    console.log("Chat name:", theChat.project_discussions?.discussion_name);
    chatName = theChat.project_discussions?.discussion_name || "Discussion";
  } else {
    // For direct messages, get participants' username
    const { data: participantsData } = await supabase
      .from("chat_participants")
      .select("user_id, profiles!chat_participants_user_id_fkey(id, username)")
      .eq("chat_id", chat_id);

    // Get the current user's ID from the server session
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Filter out the current user and get only the receiver's username
    const receiver = participantsData?.find(
      (participant) => participant.user_id !== user?.id
    );
    
    chatName = receiver?.profiles?.username || "Chat";
  }

  return (
    <div className="flex h-[calc(100vh-3rem)] flex-col overflow-hidden">
      <nav className="flex shrink-0 items-center justify-between border-b border-blackLighter p-5 text-white">
        <h1 className="text-xl font-bold text-white">{chatName}</h1>
      </nav>

      <ChatMessages chat_id={chat_id} />
      <ChatInput chat_id={chat_id} />
    </div>
  );
}
