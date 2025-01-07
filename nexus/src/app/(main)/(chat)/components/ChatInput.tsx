"use client";
import React, { useState, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { BiChevronDown, BiPlus } from "react-icons/bi";
import { MdOutlineGifBox } from "react-icons/md";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import { sendMessage } from "@/utils/processes/messageFunctions";

import styles from "@/app/ui/styles.module.css";
import { useUser, useProfile } from "@/lib/store/user";
import { Imessage, useMessage } from "@/lib/store/messages";
import { v4 as uuidv4 } from "uuid";

export default function ChatInput({
  message_identifier,
  project_identifier,
  discussion_identifier,
  isMessage,
  isProjectChat,
  isDiscussion,
}: {
  message_identifier: string;
  project_identifier: string;
  discussion_identifier: string;
  isMessage: boolean;
  isProjectChat: boolean;
  isDiscussion: boolean;
}) {
  const [showPicker, setShowPicker] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File[] | null>(null);
  const inputRef = useRef<any>(null);
  const user = useUser.getState().user;
  const profile = useProfile.getState().profile;
  const { messages, addMessage, setOptimisticIds } = useMessage((state) => state);

  //@ts-expect-error
  const mostRecentMessageId: number = messages[messages.length - 1]?.id || null;
  // console.log("Most recent message ID:", mostRecentMessageId);
  // const addMessage = useMessage((state) => state.addMessage);

  const handleSendMessage = async (e: any) => {
    e.preventDefault();
    if (newMessage.trim()) {
      const aNewMessage: Imessage = {
        //@ts-expect-error
        content: newMessage,
        created_at: new Date().toISOString(), // Current date-time as a string
        discussion: false,
        discussion_identifier: null,
        id: mostRecentMessageId + 1, // Function to generate a unique ID
        images: null,
        message: true,
        message_identifier: message_identifier,
        project: isProjectChat,
        project_identifier: project_identifier,
        read: false,
        replyingTo: null,
        user_id: user?.id, // Current user's ID
        videos: null,
        profiles: {
          id: user?.id,
          username: profile?.username,
          avatar_url: profile?.avatar_url,
        },
      };
      addMessage(aNewMessage);
      //@ts-expect-error
      setOptimisticIds(aNewMessage?.id);
      await sendMessage(
        user,
        newMessage, // content string
        null, // replyingTo json
        null, // images json
        null, // videos json
        project_identifier, // project_identifier
        isProjectChat, // project boolean
        isDiscussion, // discussion boolean
        discussion_identifier, // discussion_identifier string
        message_identifier, // message_identifier string
        isMessage, // message boolean
      );
      setNewMessage("");
      inputRef?.current?.focus();
    }
  };

  return (
    <section className={`mx-5 mb-5 shrink-0 items-start rounded-[25px] border border-black bg-blackLight`}>
      <div className="flex w-full shrink-0 items-start px-2 py-[6px]">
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
      </div>
    </section>
  );
}
