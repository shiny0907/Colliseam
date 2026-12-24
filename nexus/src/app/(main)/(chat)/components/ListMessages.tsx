"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Reply, MoreHorizontal, Copy, Pencil, Trash2, ArrowDown } from "lucide-react";
import { avatarUrl } from "@/ui/ds";
import { QuickReact, ReactionPills, useToggleReaction } from "./Reactions";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MessageTimestamp from "../../project/[projectname]/[tabname]/components/MessageTimestamp";

import { ChatMessage, useMessage, MessageState, MessageReadStatus } from "@/lib/store/zustand/messages";
import { useUser } from "@/lib/store/zustand/user";
import { createClient } from "@/utils/supabase/client";

import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, useDisclosure } from "@heroui/react";
import { DeleteAlert, EditAlert } from "./MessageActions";
import { NotificationSound } from "@/utils/sounds";

import ReplyMessage from "./ReplyMessage";

const DEFAULT_AVATAR = "/default-avatar.png";

export default function ListMessages({
  chat_id,
}: {
  chat_id: number | null;
}) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();

  const chatEndRef = useRef<HTMLDivElement>(null) as React.MutableRefObject<HTMLDivElement>;
  const scrollRef = useRef<HTMLDivElement>(null) as React.MutableRefObject<HTMLDivElement>;
  
  // Track if scroll to bottom should be prevented (for reactions)
  const shouldPreventScroll = useRef(false);
  // Keep track of last scroll position
  const lastScrollPosition = useRef({ top: 0, height: 0 });

  const user = useUser.getState().user;
  const { messages, addMessage, setActionMessage, optimisticIds, optimisticDeleteMessage, optimisticEditMessage, setReplyToMessage } = useMessage(
    (state) => state,
  );

  const [groupedMessages, setGroupedMessages] = useState([]);
  const [showBackToBottomBtn, setShowBackToBottomBtn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [activeEmojiMessageId, setActiveEmojiMessageId] = useState<string | null>(null);
  
  const supabase = createClient();
  
  // Close emoji picker when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      // Only close if clicking outside emoji picker and emoji trigger
      if (!target.closest(".emoji-picker") && !target.closest(".emoji-trigger")) {
        setActiveEmojiMessageId(null);
      }
    };
  
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);
  
  // Reset state when chat_id changes
  useEffect(() => {
    if (chat_id) {
      // Clear previous chat state
      useMessage.setState((state) => ({
        ...state,
        messages: [],
        optimisticIds: [],
        replyToMessage: undefined,
      }));

      // Fetch initial messages for the new chat
      const fetchMessages = async () => {
        setIsLoading(true);
        const { data } = await supabase
          .from("chat_messages")
          .select("*, profiles(*), replied_to_message:chat_messages!chat_messages_reply_to_fkey(*)")
          .eq("chat_id", chat_id)
          .order("created_at", { ascending: true });

        if (data) {
          data.forEach((msg: any) => {
            const message = {
              ...msg,
              id: msg.id.toString(),
              reply_to: msg.reply_to?.toString() || null,
            } as ChatMessage;
            addMessage(message);
          });
        }
        setIsLoading(false);
      };

      fetchMessages();
    }
  }, [chat_id, addMessage, supabase]);

  // Group messages by sender and time
  const groupMessages = (messages: ChatMessage[]): ChatMessage[][] => {
    const grouped: any[][] = [];
    let currentGroup: any[] = [];

    messages.forEach((message, index) => {
      if (index === 0) {
        currentGroup.push(message);
        return;
      }

      const previousMessage = messages[index - 1];
      const currentTime = new Date(message.created_at);
      const previousTime = new Date(previousMessage.created_at);

      const timeDifference = (currentTime.getTime() - previousTime.getTime()) / 1000 / 60; // Time difference in minutes

      const newDay = currentTime.toDateString() !== previousTime.toDateString();
      if (message.sender_id !== previousMessage.sender_id || timeDifference > 10 || newDay) {
        grouped.push(currentGroup); // Push the current group
        currentGroup = [message]; // Start a new group
      } else {
        currentGroup.push(message);
      }
    });

    if (currentGroup.length) {
      grouped.push(currentGroup); // Push the last group
    }
    return grouped;
  };

  // Setup Supabase realtime subscription
  useEffect(() => {
    if (!chat_id) return;

    setIsLoading(false);
    const channel = supabase
      .channel(`chat:${chat_id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `chat_id=eq.${chat_id}`,
        },
        async (payload) => {
          // Skip if this is our own optimistic message
          if (optimisticIds.includes(payload.new.id?.toString())) {
            return;
          }
      
          // Add message from other users
          if (!messages.some((m) => m.id?.toString() === payload.new.id?.toString())) {
            const { error, data } = await supabase.from("profiles").select("id, username, full_name, avatar_url").eq("id", payload.new.sender_id).single();
            if (error) {
              console.error(error);
            } else {
              const newMessage = {
                ...payload.new,
                profiles: data,
              };
              // Set scroll behavior based on who sent the message
              shouldPreventScroll.current = payload.new.sender_id !== user?.id;
              addMessage(newMessage as ChatMessage);
              // Only play sound if message is from someone else
              if (payload.new.sender_id !== user?.id) {
                const audio = new Audio(NotificationSound);
                audio.play().catch(console.error);
              }
            }
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "chat_messages",
        },
        async (payload) => {
          optimisticDeleteMessage(payload.old.id);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_messages",
          filter: `chat_id=eq.${chat_id}`,
        },
        async (payload) => {
          // When receiving an update, detect if it's a reaction (check if content hasn't changed)
          const existingMessage = messages.find(m => m.id === payload.new.id);
          if (existingMessage) {
            // It's a reaction update, prevent scrolling
            shouldPreventScroll.current = true;
            
            // Update the message
            optimisticEditMessage(payload.new as ChatMessage);
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [chat_id, messages, addMessage, optimisticIds, optimisticDeleteMessage, optimisticEditMessage, user]);

  // Update grouped messages when messages change
  useEffect(() => {
    //@ts-expect-error
    setGroupedMessages(groupMessages(messages));
  }, [messages]);

  // Save scroll position before message updates
  useEffect(() => {
    const saveScrollPosition = () => {
      const scrollContainer = scrollRef.current;
      if (scrollContainer) {
        lastScrollPosition.current = {
          top: scrollContainer.scrollTop,
          height: scrollContainer.scrollHeight
        };
      }
    };

    // Save position whenever messages might update
    saveScrollPosition();
  }, [messages.length]);

  // In the useEffect that handles scrolling
useEffect(() => {
  const chatEnd = chatEndRef.current;
  const scrollContainer = scrollRef.current;
  
  // If we're adding an emoji reaction, maintain scroll position
  if (shouldPreventScroll.current && scrollContainer) {
    const newScrollHeight = scrollContainer.scrollHeight;
    const oldScrollHeight = lastScrollPosition.current.height;
    const heightDifference = newScrollHeight - oldScrollHeight;
    
    // Adjust scroll position to maintain the same view
    if (heightDifference > 0) {
      scrollContainer.scrollTop = lastScrollPosition.current.top + heightDifference;
    } else {
      scrollContainer.scrollTop = lastScrollPosition.current.top;
    }
    
    // Reset flag after handling
    shouldPreventScroll.current = false;
    return;
  }
  
  // For new messages, ensure we scroll to bottom when:
  // 1. The current user is sending the message
  // 2. They were already near the bottom
  if (chatEnd && scrollContainer) {
    const isUserNearBottom = scrollContainer.scrollHeight - scrollContainer.scrollTop <= scrollContainer.clientHeight + 200;
    
    // Get the last message and check if it's from the current user
    const lastMessage = messages[messages.length - 1];
    const isUserSentMessage = lastMessage && lastMessage.sender_id === user?.id;
    
    // Always scroll when the current user sends a message or when near bottom
    if ((isUserSentMessage || isUserNearBottom) && !shouldPreventScroll.current) {
      setTimeout(() => {
        chatEnd.scrollIntoView({ behavior: "smooth", block: "end" });
      }, 100);
    }
  }
}, [groupedMessages, chat_id, messages, user?.id]);

  // Detect when user scrolls away from bottom
  const handleOnScroll = () => {
    const scrollContainer = scrollRef.current;
    
    if (scrollContainer) {
      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const isAtBottom = scrollHeight - clientHeight - scrollTop < 100;
      setShowBackToBottomBtn(!isAtBottom);
    }
  };

  // Loading skeleton
  const renderSkeleton = () => (
    <div className="animate-pulse space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center space-x-4">
          <div className="h-10 w-10 rounded-full bg-blackLighter"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 w-3/4 rounded bg-blackLighter"></div>
            <div className="h-4 w-1/2 rounded bg-blackLighter"></div>
          </div>
        </div>
      ))}
    </div>
  );

  // Function to mark messages as read
  const markMessagesAsRead = async () => {
    if (!user) return;

    const unreadMessages = messages.filter((msg) => msg.sender_id !== user.id);
    if (unreadMessages.length === 0) return;

    const { error } = await supabase.rpc("mark_messages_as_read", {
      p_message_ids: unreadMessages.map((msg) => msg.id),
      p_user_id: user.id,
    });

    if (error) {
      console.error("Error marking messages as read:", error);
    }
  };

  // Subscribe to read status changes
  useEffect(() => {
    if (!user || !chat_id) return;

    const channel = supabase
      .channel(`read-status-${chat_id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "message_read_status",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          // Update the read status in the messages store
          const { new: newStatus, old: oldStatus, eventType } = payload;

          useMessage.setState(
            (state: MessageState): Partial<MessageState> => ({
              messages: state.messages.map((msg: ChatMessage): ChatMessage => {
                // @ts-expect-error
                if (msg.id === newStatus?.message_id) {
                  // @ts-expect-error
                  const updatedReadStatus: MessageReadStatus[] =
                    eventType === "DELETE"
                      ? (msg.read_status || []).filter((status) => status.user_id !== oldStatus.user_id)
                      : [...(msg.read_status || []).filter((status) => status.user_id !== newStatus.user_id), newStatus];

                  return {
                    ...msg,
                    read_status: updatedReadStatus,
                  };
                }
                return msg;
              }),
            }),
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user, chat_id]);

  // Check if user has scrolled to bottom and mark messages as read
  const handleScroll = useCallback(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
    const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 1;

    if (isAtBottom) {
      markMessagesAsRead();
    }
  }, [messages]);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer) return;

    scrollContainer.addEventListener("scroll", handleScroll);
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, [handleScroll]);

  // Also mark as read when component mounts and messages are at bottom
  useEffect(() => {
    if (messages.length > 0) {
      const scrollContainer = scrollRef.current;
      if (!scrollContainer) return;

      const { scrollTop, scrollHeight, clientHeight } = scrollContainer;
      const isAtBottom = Math.abs(scrollHeight - clientHeight - scrollTop) < 1;

      if (isAtBottom) {
        markMessagesAsRead();
      }
    }
  }, [messages]);

  const handleEmojiClick = (messageId: string) => {
    shouldPreventScroll.current = true;
    setActiveEmojiMessageId((prev) => (prev === messageId ? null : messageId));
  };

  // Double-click a message to heart it (a heart pops on the bubble)
  const toggleReaction = useToggleReaction();
  const [heartBurst, setHeartBurst] = useState<string | null>(null);
  const heartIt = (id: string) => {
    toggleReaction(id, "❤️");
    shouldPreventScroll.current = true;
    setHeartBurst(id);
    setTimeout(() => setHeartBurst((b) => (b === id ? null : b)), 700);
  };

  // Names for reaction tooltips
  const names: Record<string, string> = {};
  messages.forEach((m) => m.profiles && (names[m.sender_id] = (m.profiles.full_name || m.profiles.username).split(" ")[0]));

  const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });

  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      {chat_id ? (
        <div
          ref={scrollRef}
          className="scroll flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden"
          onScroll={handleOnScroll}
        >
          {/* push short chats to the bottom, like every chat app */}
          <div className="flex-1" />
          <div className="flex flex-col px-3 pb-4 pt-6 md:px-6">
            {isLoading ? (
              renderSkeleton()
            ) : groupedMessages.length ? (
              groupedMessages.map((messageGroup: ChatMessage[], groupIndex: number) => {
                const first = messageGroup[0];
                const mine: boolean = first?.sender_id === user?.id;
                const sender = first?.profiles;
                const prev = groupedMessages[groupIndex - 1] as ChatMessage[] | undefined;
                const newDay = !prev || dayKey(prev[0].created_at) !== dayKey(first.created_at);

                return (
                  <section key={first?.id || groupIndex}>
                    {newDay && (
                      <div className="my-5 flex items-center gap-3" role="separator">
                        <span className="h-px flex-1 bg-blackLighter" />
                        <span className="text-xs font-semibold text-white/50">{dayLabel(first.created_at)}</span>
                        <span className="h-px flex-1 bg-blackLighter" />
                      </div>
                    )}

                    <div className={`mt-4 flex gap-3 ${mine ? "flex-row-reverse" : ""}`}>
                      {/* room for the avatar, which is pinned to the first bubble below */}
                      <div className="w-9 shrink-0" />

                      <div className={`flex min-w-0 flex-1 flex-col ${mine ? "items-end" : "items-start"}`}>
                        {/* Name and time (Figma: "Donyall 5:39pm") */}
                        <div className={`mb-1 flex items-baseline gap-2 px-1 ${mine ? "flex-row-reverse" : ""}`}>
                          <span className="text-sm font-semibold text-white/85">{mine ? "You" : sender?.full_name || sender?.username}</span>
                          <span className="text-xs text-white/45">{clock(first.created_at)}</span>
                        </div>

                        <div className={`flex w-full flex-col gap-0.5 ${mine ? "items-end" : "items-start"}`}>
                          {messageGroup.map((message: ChatMessage, i: number) => {
                            // Messages sent one after another read as one block: the corners where two bubbles meet, on the
                            // sender's side, are nearly square. A quoted message in between breaks the block.
                            const joinsAbove = i > 0 && !message.reply_to;
                            const joinsBelow = i < messageGroup.length - 1 && !messageGroup[i + 1].reply_to;
                            const corners = mine
                              ? `rounded-[20px] ${joinsAbove ? "rounded-tr-[4px]" : ""} ${joinsBelow ? "rounded-br-[4px]" : ""}`
                              : `rounded-[20px] ${joinsAbove ? "rounded-tl-[4px]" : ""} ${joinsBelow ? "rounded-bl-[4px]" : ""}`;
                            const menuOpen = activeEmojiMessageId === message.id;
                            const pending = optimisticIds.includes(String(message.id));

                            return (
                              <div key={message.id} id={`msg-${message.id}`} className={`group/msg flex w-full flex-col ${i > 0 && message.reply_to ? "mt-2" : ""}`}>
                                {message.reply_to && <ReplyMessage messageID={message.reply_to} mine={mine} replier={(sender?.full_name || sender?.username || "").split(" ")[0] || undefined} />}

                                <div className={`relative flex items-center gap-1 ${mine ? "flex-row-reverse" : ""}`}>
                                  {/* Avatar beside the group's first bubble (also when that bubble is a reply) */}
                                  {i === 0 && (
                                    <Link
                                      href={`/profile/${sender?.username}`}
                                      className={`absolute top-1 ${mine ? "-right-12" : "-left-12"}`}
                                      tabIndex={-1}
                                      aria-hidden
                                    >
                                      {/* eslint-disable-next-line @next/next/no-img-element */}
                                      <img src={avatarUrl(sender?.avatar_url)} alt="" className="size-9 rounded-full object-cover" />
                                    </Link>
                                  )}
                                  <div
                                    title={new Date(message.created_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                                    onDoubleClick={() => heartIt(String(message.id))}
                                    onMouseDown={(e) => e.detail > 1 && e.preventDefault()}
                                    className={`relative max-w-[min(640px,80%)] cursor-default select-text px-4 py-2.5 text-[15px] leading-6 ${corners} ${
                                      mine ? "bg-primary text-white" : "bg-blackLight text-white"
                                    } ${pending ? "opacity-70" : ""}`}
                                    style={{ wordBreak: "break-word" }}
                                  >
                                    {heartBurst === String(message.id) && (
                                      <span aria-hidden className="ds-heart-pop pointer-events-none absolute inset-0 flex items-center justify-center text-3xl">
                                        ❤️
                                      </span>
                                    )}
                                    <MessageWithReadMore text={message.content} isEdit={false} isSender={mine} />
                                    {message.is_edit && <span className={`text-xs ${mine ? "text-white/70" : "text-white/45"}`}> (edited)</span>}
                                  </div>

                                  {/* Hover bar: react, reply, more (Figma) */}
                                  <div
                                    className={`flex shrink-0 items-center transition-opacity ${
                                      menuOpen ? "opacity-100" : "opacity-0 focus-within:opacity-100 group-hover/msg:opacity-100"
                                    } ${mine ? "flex-row-reverse" : ""}`}
                                  >
                                    <QuickReact
                                      messageId={String(message.id)}
                                      align={mine ? "right" : "left"}
                                      onOpenChange={(o) => {
                                        shouldPreventScroll.current = true;
                                        setActiveEmojiMessageId(o ? message.id : null);
                                      }}
                                    />
                                    <button
                                      type="button"
                                      className="flex size-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-blackLight hover:text-white"
                                      onMouseDown={(e) => e.preventDefault()}
                                      onClick={() => {
                                        setReplyToMessage(message);
                                        document.getElementById("chat-composer")?.focus();
                                      }}
                                      aria-label="Reply"
                                      title="Reply"
                                    >
                                      <Reply className="size-[18px]" strokeWidth={1.75} />
                                    </button>
                                    <Dropdown placement={mine ? "bottom-end" : "bottom-start"} classNames={{ content: "min-w-[180px] rounded-xl border border-blackLighter bg-[#1C1C1C] p-1" }}>
                                      <DropdownTrigger>
                                        <button
                                          type="button"
                                          className="flex size-8 items-center justify-center rounded-full text-white/60 transition-colors hover:bg-blackLight hover:text-white"
                                          aria-label="More"
                                          title="More"
                                        >
                                          <MoreHorizontal className="size-[18px]" strokeWidth={1.75} />
                                        </button>
                                      </DropdownTrigger>
                                      <DropdownMenu
                                        aria-label="Message actions"
                                        disabledKeys={mine ? [] : ["edit", "delete"]}
                                        itemClasses={{ base: "rounded-lg px-3 py-2 text-sm text-white data-[hover=true]:bg-blackLight data-[hover=true]:text-white" }}
                                        onAction={(key) => {
                                          if (key === "reply") setReplyToMessage(message);
                                          if (key === "copy") navigator.clipboard?.writeText(message.content);
                                          if (key === "edit") {
                                            setActionMessage(message);
                                            onOpen2();
                                          }
                                          if (key === "delete") {
                                            setActionMessage(message);
                                            onOpen();
                                          }
                                        }}
                                      >
                                        <DropdownItem key="reply" startContent={<Reply className="size-4" strokeWidth={1.75} />}>
                                          Reply
                                        </DropdownItem>
                                        <DropdownItem key="copy" startContent={<Copy className="size-4" strokeWidth={1.75} />}>
                                          Copy text
                                        </DropdownItem>
                                        {mine ? (
                                          <DropdownItem key="edit" startContent={<Pencil className="size-4" strokeWidth={1.75} />}>
                                            Edit
                                          </DropdownItem>
                                        ) : null}
                                        {mine ? (
                                          <DropdownItem
                                            key="delete"
                                            className="text-[#FF8080] data-[hover=true]:!bg-danger/15 data-[hover=true]:!text-[#FF8080]"
                                            startContent={<Trash2 className="size-4" strokeWidth={1.75} />}
                                          >
                                            Delete
                                          </DropdownItem>
                                        ) : null}
                                      </DropdownMenu>
                                    </Dropdown>
                                  </div>
                                </div>

                                <ReactionPills message={message} mine={mine} names={names} />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </section>
                );
              })
            ) : (
              <div className="flex flex-col items-center py-16 text-center">
                <span className="mb-3 flex size-14 items-center justify-center rounded-full bg-blackLight text-2xl">👋</span>
                <p className="font-semibold text-white">No messages yet</p>
                <p className="mt-1 text-sm text-white/60">Say hi to start the conversation.</p>
              </div>
            )}
            <div ref={chatEndRef} className="h-px" />
          </div>
        </div>
      ) : (
        <div className="flex h-full items-center justify-center">
          <p className="text-white/50">Select a chat to start messaging</p>
        </div>
      )}

      {/* Back to the newest message */}
      {showBackToBottomBtn && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="ds-panel-in absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-blackLighter bg-[#1C1C1C] px-3.5 py-2 text-xs font-semibold text-white shadow-xl hover:bg-blackLight"
        >
          <ArrowDown className="size-4" strokeWidth={1.75} />
          Newest messages
        </button>
      )}

      {/* Message Action Modals */}
      <DeleteAlert isOpen={isOpen} onOpen={onOpen} onOpenChange={onOpenChange} />
      <EditAlert isOpen={isOpen2} onOpen={onOpen2} onOpenChange={onOpenChange2} />
    </div>
  );
}

// ---------- time helpers ----------
const dayKey = (d: string) => new Date(d).toDateString();
const clock = (d: string) => new Date(d).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }).toLowerCase().replace(" ", "");
function dayLabel(d: string) {
  const date = new Date(d);
  const days = Math.round((new Date(new Date().toDateString()).getTime() - new Date(date.toDateString()).getTime()) / 864e5);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  const sameYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString([], { weekday: days < 7 ? "long" : undefined, month: "long", day: "numeric", year: sameYear ? undefined : "numeric" });
}
