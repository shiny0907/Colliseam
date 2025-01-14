"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import ListMessages from "@/app/(main)/(chat)/components/ListMessages";
import ChatInput from "@/app/(main)/(chat)/components/ChatInput";
import { OpenMemberListIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import MembersList from "../components/internalMembersList";

export default function Chat({ prjName, category, chName, chatId }) {
  const [showMemberList, setShowMemberList] = useState(true);
  const supabase = createClient();

  const getChatId = async () => {
    return chatId;
  };


  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <nav className="flex justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
        <h1 className="text-lg font-bold">{chName}</h1>
        <button onClick={() => setShowMemberList((prev) => !prev)}>
          <OpenMemberListIcon size={25} />
        </button>
      </nav>

      <div className="flex">
        <main style={{ height: "calc(100vh - 69px)" }} className="relative flex-1 overflow-y-auto px-5">
          <ListMessages getChatId={getChatId} />
          <ChatInput getChatId={getChatId} />
        </main>

        {showMemberList && <MembersList hideTabs={false} isExpandable={false} showTitle={false} />}
      </div>
    </div>
  );
}

