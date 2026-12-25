"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { ArrowUp, Check, Pencil, Reply, X } from "lucide-react";
import { toast } from "sonner";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import { createClient } from "@/utils/supabase/client";
import styles from "@/ui/styles.module.css";
import { useUser, useProfile } from "@/lib/store/zustand/user";
import { ChatMessage, useMessage } from "@/lib/store/zustand/messages";
import useChatStore from "@/lib/store/useChatStore";
import debounce from "lodash.debounce";
import { v4 as uuidv4 } from "uuid";
import { useTextareaMentions } from "@/ui/ds/Mentions";
import { notifyMentions } from "@/lib/social";

export default function ChatInput({ chat_id, where = "a chat", blocked }: { chat_id: number; where?: string; blocked?: string }) {
  const [newMessage, setNewMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const { updateTypingStatus } = useChatStore();
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const inputRef = useRef<any>(null);
  const { user } = useUser.getState();
  const profile = useProfile.getState().profile;
  const { messages, addMessage, setOptimisticIds, clearOptimisticId, optimisticDeleteMessage, optimisticEditMessage, replyToMessage, setReplyToMessage, editMessage, setEditMessage } = useMessage((state) => state);
  const supabase = createClient();
  // @mentions: people who wrote in this chat come first
  const talkers = [...new Set(messages.map((m) => m.sender_id).filter((id) => id && id !== user?.id))];
  const mentions = useTextareaMentions(newMessage, setNewMessage, inputRef, talkers);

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

  // Fit the box to its text, with the cursor at the end
  const settleBox = () =>
    setTimeout(() => {
      const el = inputRef.current as HTMLTextAreaElement | null;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 200) + "px";
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }, 0);

  // Editing happens right here in the box. What was being typed waits, and comes back afterwards
  const waitingDraft = useRef<string | null>(null);
  useEffect(() => {
    if (editMessage) {
      if (waitingDraft.current === null) waitingDraft.current = newMessage;
      setNewMessage(editMessage.content);
      settleBox();
    } else if (waitingDraft.current !== null) {
      setNewMessage(waitingDraft.current);
      waitingDraft.current = null;
      settleBox();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMessage?.id]);

  const handleSaveEdit = async () => {
    if (!editMessage) return;
    const before = messages.find((m) => m.id === editMessage.id) || editMessage;
    const content = newMessage.trim();
    setEditMessage(undefined);
    if (!content || content === before.content) return;

    optimisticEditMessage({ ...before, content, is_edit: true });
    const { error } = await supabase.from("chat_messages").update({ content, is_edit: true }).eq("id", before.id);
    if (error) {
      console.error("Error editing message:", error);
      optimisticEditMessage(before);
      toast.error("Couldn't save your edit. Try again.");
    }
  };

  const handleSendMessage = async (e: React.FormEvent | React.KeyboardEvent) => {
    e.preventDefault();
    if (editMessage) return handleSaveEdit();

    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }

    setNewMessage("");
    if (newMessage.trim()) {
      // Generate a temporary ID using uuidv4
      const tempId = uuidv4();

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

        const { error } = await supabase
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
        clearOptimisticId(tempId);
        // tell anyone @mentioned; a project channel says which one ("#general in StudySync")
        const seg = location.pathname.split("/").map(decodeURIComponent);
        const place = seg[1] === "project" && seg.length >= 5 ? `#${seg[4]} in ${seg[2]}` : where;
        notifyMentions(newMessage, { id: user.id, username: profile?.username || "Someone", avatar_url: profile?.avatar_url }, place, location.pathname + location.search).catch(() => 0);
      } catch (error) {
        console.error("Error sending message:", error);
        // It never arrived: take it back out and give the text back
        clearOptimisticId(tempId);
        optimisticDeleteMessage(tempId);
        setNewMessage((now) => now || newMessage);
        toast.error("Couldn't send your message. Try again.");
      }
    }
  };

  // Clear reply and edit on unmount
  useEffect(() => {
    return () => {
      setReplyToMessage(undefined);
      setEditMessage(undefined);
    };
  }, [setReplyToMessage, setEditMessage]);

  // Reply chosen: put the cursor in the box
  useEffect(() => {
    if (replyToMessage) inputRef.current?.focus();
  }, [replyToMessage]);

  if (!chat_id) return null;
  if (blocked)
    return (
      <div className="shrink-0 px-3 pb-3 pt-1 md:px-6 md:pb-5">
        <p className="rounded-3xl bg-blackLight px-5 py-3.5 text-center text-sm text-white/60">{blocked}</p>
      </div>
    );

  const canSend = newMessage.trim().length > 0;
  const replyingToMe = replyToMessage && replyToMessage.sender_id === user?.id;

  return (
    <div className="shrink-0 px-3 pb-3 pt-1 md:px-6 md:pb-5">
      <form
        onSubmit={(e) => canSend && handleSendMessage(e)}
        className="overflow-visible rounded-3xl border border-transparent bg-blackLight transition-colors focus-within:border-white/15"
      >
        {/* Figma: "Replying to Donyall" joined on top of the box */}
        {replyToMessage && (
          <div className="ds-panel-in flex items-center gap-3 border-b border-blackLighter py-2.5 pl-5 pr-2">
            <Reply className="size-4 shrink-0 text-white/50" strokeWidth={1.75} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="text-white/60">
                Replying to <span className="font-semibold text-white">{replyingToMe ? "yourself" : replyToMessage.profiles?.username}</span>
              </p>
              <p className="truncate text-white/45">{replyToMessage.content}</p>
            </div>
            <button
              type="button"
              onClick={() => setReplyToMessage(undefined)}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-white/60 hover:bg-blackLighter hover:text-white"
              aria-label="Cancel reply"
              title="Cancel reply (Esc)"
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </div>
        )}

        {editMessage && (
          <div className="ds-panel-in flex items-center gap-3 border-b border-blackLighter py-2.5 pl-5 pr-2">
            <Pencil className="size-4 shrink-0 text-white/50" strokeWidth={1.75} />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-semibold text-white">Editing message</p>
              <p className="truncate text-white/45">{editMessage.content}</p>
            </div>
            <button
              type="button"
              onClick={() => setEditMessage(undefined)}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-white/60 hover:bg-blackLighter hover:text-white"
              aria-label="Cancel edit"
              title="Cancel edit (Esc)"
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </div>
        )}

        <div className="flex items-end gap-1 py-1.5 pl-1.5 pr-1.5">
          <EmojiPicker
            showPicker={showEmojiPicker}
            // @ts-expect-error
            setShowPicker={(showPicker) => setShowEmojiPicker(showPicker)}
            newMessage={newMessage}
            setNewMessage={setNewMessage}
            inputRef={inputRef}
            emojiSize={24}
            emojiButtonSize={36}
            align="left"
          />

          <textarea
            id="chat-composer"
            value={newMessage}
            onChange={(e) => {
              handleMessageChange(e);
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 200) + "px";
            }}
            onKeyDown={(e) => {
              if (mentions.onKeyDown(e)) return;
              if (e.key === "Escape" && (replyToMessage || editMessage)) {
                e.preventDefault();
                setReplyToMessage(undefined);
                setEditMessage(undefined);
              }
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (canSend) handleSendMessage(e);
              }
            }}
            rows={1}
            aria-label="Message"
            className={`max-h-[200px] min-h-9 flex-1 resize-none bg-transparent px-2 py-1.5 text-[15px] leading-6 text-white outline-none placeholder:text-white/40 ${styles.scroll}`}
            placeholder={editMessage ? "Edit your message" : replyToMessage ? "Write a reply" : "Message"}
            ref={inputRef}
            onSelect={mentions.onSelect}
            onBlur={mentions.onBlur}
          />
          {mentions.menu}

          <button
            type="submit"
            disabled={!canSend}
            aria-label={editMessage ? "Save edit" : "Send"}
            title={editMessage ? "Save (Enter)" : "Send (Enter)"}
            className={`flex size-9 shrink-0 items-center justify-center rounded-full transition-all ${
              canSend ? "scale-100 bg-primary text-white hover:bg-primaryHover" : "scale-90 bg-transparent text-white/25"
            }`}
          >
            {editMessage ? <Check className="size-5" strokeWidth={2} /> : <ArrowUp className="size-5" strokeWidth={2} />}
          </button>
        </div>
      </form>
    </div>
  );
}
