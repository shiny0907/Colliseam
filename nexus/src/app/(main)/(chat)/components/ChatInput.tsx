"use client";
import React, { useState, useRef, useEffect } from "react";
import { BiPlus } from "react-icons/bi";
import { MdOutlineGifBox } from "react-icons/md";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import { createClient } from "@/utils/supabase/client";
import styles from "@/app/ui/styles.module.css";
import { useUser, useProfile } from "@/lib/store/user";
import { ChatMessage, useMessage } from "@/lib/store/messages";

export default function ChatInput({ chat_id }: { chat_id: number }) {
  // const [chat_id, setChatId] = useState<number | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const inputRef = useRef<any>(null);
  const user = useUser.getState().user;
  const profile = useProfile.getState().profile;
  const { messages, addMessage, setOptimisticIds } = useMessage((state) => state);
  const supabase = createClient();

  const mostRecentMessageId: number = messages[messages.length - 1]?.id || 0;

  // useEffect(() => {
  //   const initChatId = async () => {
  //     const id = await getChatId();
  //     setChatId(id);
  //   };
  //   initChatId();
  // }, [getChatId]);

  const handleSendMessage = async (e: any) => {
    e.preventDefault();
    if (!chat_id) return;

    setNewMessage("");
    if (newMessage.trim()) {
      const aNewMessage: ChatMessage = {
        id: mostRecentMessageId + 1,
        content: newMessage,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        chat_id: chat_id,
        sender_id: user?.id || "",
        attachments: null,
        metadata: null,
        read: false,
        reply_to: null,
        is_edit: false,
        profiles: {
          id: user?.id || "",
          username: profile?.username || "",
          avatar_url: profile?.avatar_url || "",
        },
      };

      addMessage(aNewMessage);
      setOptimisticIds(String(aNewMessage.id));
      // @ts-expect-error
      const { error } = await supabase.from("chat_messages").insert({
        content: newMessage,
        chat_id: chat_id,
        sender_id: user?.id,
        is_edit: false,
      });

      if (error) console.error("Error sending message:", error);
      inputRef?.current?.focus();
    }
  };

  if (!chat_id) return null;

  return (
    <section
      style={{ width: "calc(100% - 40px)" }}
      className={`mx-auto mb-5 flex shrink-0 items-start rounded-[25px] border border-black bg-blackLight px-2 py-[6px]`}
    >
      <div className="flex gap-2">
        <button>
          <BiPlus className="box-content h-[24px] w-[24px] rounded-full p-1 text-white opacity-75 hover:bg-blackLighter hover:opacity-100" />
        </button>
        <div className="mr-1 w-[2px] rounded-full bg-white/10"></div>
      </div>

      <textarea
        value={newMessage}
        onChange={(e) => {
          setNewMessage(e.target.value);
          e.target.style.height = "auto";
          e.target.style.height = e.target.scrollHeight + "px";

          if (e.target.scrollHeight > 288) {
            e.target.style.height = "288px";
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            // scrollToBottom();
            if (newMessage.trim()) {
              e.preventDefault();
              handleSendMessage(e);
            } else {
              e.preventDefault();
            }
          }
        }}
        rows={1}
        className={`max-h-[288px] w-full resize-none bg-blackLight px-3 py-1 text-white placeholder:text-white/50 focus:outline-none ${styles.scroll}`}
        placeholder="Message..."
        ref={inputRef}
      />

      <div className="flex gap-2">
        <div className="mx-1 w-[2px] rounded-full bg-white/10"></div>
        <button>
          <MdOutlineGifBox className="box-content h-[24px] w-[24px] rounded-full p-1 text-white opacity-75 hover:bg-blackLighter hover:opacity-100" />
        </button>
        <EmojiPicker
          showPicker={showPicker}
          setShowPicker={setShowPicker}
          newMessage={newMessage}
          setNewMessage={setNewMessage}
          inputRef={inputRef}
        />
      </div>
    </section>
  );
}
