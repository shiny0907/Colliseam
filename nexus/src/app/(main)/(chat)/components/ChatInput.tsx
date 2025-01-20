"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { BiPlus } from "react-icons/bi";
import { MdOutlineGifBox } from "react-icons/md";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import { createClient } from "@/utils/supabase/client";
import styles from "@/app/ui/styles.module.css";
import { useUser, useProfile } from "@/lib/store/user";
import { ChatMessage, useMessage } from "@/lib/store/messages";
import useChatStore from "@/lib/store/useChatStore";
import debounce from "lodash.debounce";
import { v4 as uuidv4 } from "uuid";

export default function ChatInput({ chat_id }: { chat_id: number }) {
  const [newMessage, setNewMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const { updateTypingStatus } = useChatStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const inputRef = useRef<any>(null);
  const user = useUser.getState().user;
  const profile = useProfile.getState().profile;
  const { messages, addMessage, setOptimisticIds, replyToMessage, setReplyToMessage } = useMessage((state) => state);
  const supabase = createClient();

  // const mostRecentMessageId: number = messages[messages.length - 1]?.id || 0;

  const handleTyping = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    try {
      // Clear any existing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      // Set typing status to true
      await updateTypingStatus(chat_id, user.id, true);

      // Set a timeout to clear the typing status after 2 seconds of no typing
      typingTimeoutRef.current = setTimeout(async () => {
        await updateTypingStatus(chat_id, user.id, false);
      }, 2000);
    } catch (error) {
      console.error("Error updating typing status:", error);
    }
  }, [chat_id, updateTypingStatus]);

  // Debounce the typing handler
  const debouncedHandleTyping = useCallback(
    debounce(() => {
      handleTyping();
    }, 500),
    [handleTyping],
  );

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setNewMessage(e.target.value);
    debouncedHandleTyping();
  };

  useEffect(() => {
    // Cleanup typing status on unmount
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      // Clear typing status when component unmounts
      const clearTyping = async () => {
        try {
          const {
            data: { user },
          } = await supabase.auth.getUser();
          if (user) {
            await updateTypingStatus(chat_id, user.id, false);
          }
        } catch (error) {
          console.error("Error clearing typing status:", error);
        }
      };
      clearTyping();
    };
  }, [chat_id, updateTypingStatus]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    setNewMessage("");
    if (newMessage.trim()) {
      // Generate a temporary ID using uuidv4
      const tempId = uuidv4();
      console.log("tempId", tempId);

      const aNewMessage: ChatMessage = {
        id: tempId,
        content: newMessage,
        chat_id: chat_id,
        sender_id: user?.id || "",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        profiles: {
          username: profile?.username || "",
          avatar_url: profile?.avatar_url || "",
          id: user?.id || "",
        },
        reply_to: replyToMessage?.id || null,
        attachments: [],
        metadata: {},
        read: false,
        is_edit: false,
      };

      // Add optimistic message and track its ID
      addMessage(aNewMessage);
      setOptimisticIds(tempId);

      // Clear reply state
      setReplyToMessage(undefined);

      try {
        if (!user?.id) {
          throw new Error("User must be logged in to send messages");
        }

        const { data, error } = await supabase
          .from("chat_messages")
          .insert({
            id: tempId, // Specify the UUID we want to use
            content: newMessage,
            chat_id: chat_id,
            sender_id: user.id,
            reply_to: replyToMessage?.id ?? null,
          })
          .select()
          .single();

        if (error) throw error;

        // The real message will be handled by the subscription
        console.log("Message sent successfully:", data);
      } catch (error) {
        console.error("Error sending message:", error);
        // TODO: Handle error - maybe show error state or retry option
      }
    }
  };

  // Clear reply on unmount
  useEffect(() => {
    return () => {
      setReplyToMessage(undefined);
    };
  }, [setReplyToMessage]);

  if (!chat_id) return null;

  return (
    <div className="relative">
      {replyToMessage && (
        <div className="absolute -top-14 left-0 right-0 flex items-center justify-between rounded-t-xl bg-blackLight px-4 py-2">
          <div className="flex items-center gap-2">
            <div className="h-4 w-1 rounded-full bg-primary" />
            <p className="text-sm text-white/80">
              Replying to <span className="font-medium text-primary">{replyToMessage.profiles?.username}</span>
            </p>
          </div>
          <button onClick={() => setReplyToMessage(undefined)} className="rounded-lg p-1 text-white/80 hover:bg-white/10">
            ×
          </button>
        </div>
      )}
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
            handleMessageChange(e);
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
            showPicker={false}
            // @ts-expect-error
            setShowPicker={(showPicker) => console.log(showPicker)}
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            inputRef={inputRef}
          />
        </div>
      </section>
    </div>
  );
}
