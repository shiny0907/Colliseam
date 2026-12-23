"use client";
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";
import { CornerUpLeft } from "lucide-react";
import { ChatMessage, useMessage } from "@/lib/store/zustand/messages";
import { useUser } from "@/lib/store/zustand/user";

// "You replied to Maya", then the quoted message as a faded bubble.
// It shares the reply bubble's edge, with the same small gap as any two bubbles.
// Click the quote to jump to the original.
export default function ReplyMessage({ messageID, mine, replier }: { messageID: string; mine?: boolean; replier?: string }) {
  const supabase = createClient();
  const me = useUser((s) => s.user);
  const inStore = useMessage((s) => s.messages.find((m) => String(m.id) === String(messageID)));
  const [fetched, setFetched] = useState<ChatMessage | null>(null);
  const message = inStore || fetched;

  useEffect(() => {
    if (inStore || !messageID) return;
    supabase
      .from("chat_messages")
      .select("*, profiles!chat_messages_sender_id_fkey(*)")
      .eq("id", messageID)
      .single()
      .then(({ data }) => data && setFetched(data as ChatMessage));
  }, [messageID, inStore]);

  const original = message?.sender_id === me?.id ? (mine ? "yourself" : "you") : message?.profiles?.username || "a message";
  const who = mine ? "You" : replier || "Someone";

  const jump = () => {
    const el = document.getElementById(`msg-${messageID}`);
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.classList.add("ds-flash");
    setTimeout(() => el.classList.remove("ds-flash"), 1200);
  };

  return (
    <div className={`flex flex-col ${mine ? "items-end" : "items-start"}`}>
      <span className="mb-1 flex items-center gap-1 px-1 text-xs text-white/50">
        <CornerUpLeft className="size-3" strokeWidth={2} />
        {who} replied to <span className="font-semibold text-white/70">{original}</span>
      </span>
      <button
        type="button"
        onClick={jump}
        title="Go to the message"
        className="mb-1 max-w-[min(520px,75%)] rounded-[18px] border border-blackLighter bg-[#161616] px-4 py-2 text-left text-sm leading-5 text-white/50 transition-colors hover:border-white/20 hover:text-white/70"
      >
        <span className="line-clamp-2">{message ? message.content : "This message was deleted"}</span>
      </button>
    </div>
  );
}
