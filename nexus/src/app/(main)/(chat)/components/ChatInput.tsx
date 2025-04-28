"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { BiPlus } from "react-icons/bi";
import { IoCloseCircle } from "react-icons/io5";
import { MdOutlineGifBox } from "react-icons/md";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import { createClient } from "@/utils/supabase/client";
import styles from "@/ui/styles.module.css";
import { useUser, useProfile } from "@/lib/store/zustand/user";
import { ChatMessage, useMessage } from "@/lib/store/zustand/messages";
import useChatStore from "@/lib/store/useChatStore";
import debounce from "lodash.debounce";
import { v4 as uuidv4 } from "uuid";

export default function ChatInput({ chat_id }: { chat_id: number }) {
  const [newMessage, setNewMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const { updateTypingStatus } = useChatStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const inputRef = useRef<any>(null);
  const { user } = useUser.getState();
  const profile = useProfile.getState().profile;
  const { messages, addMessage, setOptimisticIds, replyToMessage, setReplyToMessage } = useMessage((state) => state);
  const supabase = createClient();

  // const mostRecentMessageId: number = messages[messages.length - 1]?.id || 0;

  const handleTyping = useCallback(async () => {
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

    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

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
        metadata: {}, // @ts-expect-error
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
    <div className="flex flex-col w-full">
      <div 
        style={{ width: "calc(100% - 40px)" }}
        // className="mx-auto mb-5 flex flex-col"
        className="mx-auto mb-5 flex flex-col"
      >
        <div 
          className={`
            transform transition-all duration-100 ease
            ${replyToMessage 
              ? 'opacity-100 translate-y-0 max-h-[60px]' 
              : 'opacity-0 -translate-y-2 max-h-0 overflow-hidden'
            }
          `}
        >
          {replyToMessage && (
            <div className="flex items-center justify-between bg-blackLight px-4 py-2 rounded-t-3xl border border-blackLighter border-b-0">
              <div className="flex items-center">
                <p className="text-sm font-medium text-white/75">
                  Replying to <span className="font-medium text-primary">{replyToMessage.profiles?.username}</span>
                </p>
              </div>
              <button 
                onClick={() => setReplyToMessage(undefined)}
                className="text-lg p-1 text-white/75 hover:text-white transition-colors"
              >
                <IoCloseCircle />
              </button>
            </div>
          )}
        </div>

        <section
          className={`
            flex shrink-0 items-start bg-blackLight px-2 py-[6px] border border-blackLighter focus-within:border-primary
            transition-[border-radius] duration-200 ease
            ${replyToMessage ? 'rounded-b-3xl' : 'rounded-3xl'}
          `}
        >
          <div className="flex gap-2">
            <button>
              <BiPlus className="box-content h-[24px] w-[24px] rounded-full p-1 text-white opacity-75 hover:bg-blackLighter hover:opacity-100" />
            </button>
            <div className="mr-1 w-[1px] rounded-full bg-blackLighter"></div>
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
            <div className="mx-1 w-[1px] rounded-full bg-blackLighter"></div>
            <button >
              <MdOutlineGifBox className="box-content h-[24px] w-[24px] rounded-full p-1 text-white opacity-75 hover:bg-blackLighter hover:opacity-100" />
            </button>
            <EmojiPicker
              showPicker={showEmojiPicker}
              // @ts-expect-error
              setShowPicker={(showPicker) => setShowEmojiPicker(showPicker)}
              newMessage={newMessage}
              setNewMessage={setNewMessage}
              inputRef={inputRef}
              emojiSize={24}
              emojiButtonSize={36}
            />
          </div>
        </section>
      </div>
    </div>
  );
}
