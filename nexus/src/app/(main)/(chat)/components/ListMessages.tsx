"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import Image from "next/image";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MessageTimestamp from "../../project/[projectname]/[tabname]/components/MessageTimestamp";

import { ChatMessage, useMessage, MessageState, MessageReadStatus } from "@/lib/store/zustand/messages";
import { useUser } from "@/lib/store/zustand/user";
import { createClient } from "@/utils/supabase/client";

import { EmojiIcon, ReplyIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import EmojiReaction from "@/app/(main)/(messages)/messages/components/EmojiReaction";
import MessageReactions from "@/app/(main)/(messages)/messages/components/MessageReactions";
import { HiDotsHorizontal } from "react-icons/hi";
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

      if (message.sender_id !== previousMessage.sender_id || timeDifference > 5) {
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
            const { error, data } = await supabase.from("profiles").select("id, username, avatar_url").eq("id", payload.new.sender_id).single();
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

  return (
    <div className="relative flex-1 overflow-hidden">
      {chat_id ? (
        <section className="flex h-full grow flex-col">
          <div className="scroll flex-1 overflow-y-auto" onScroll={handleOnScroll}>
            <div className="flex h-full flex-col justify-end">
              <div className="mx-5 flex h-full flex-col gap-1" ref={scrollRef}>
                {isLoading ? (
                  renderSkeleton()
                ) : groupedMessages.length ? (
                  groupedMessages.map((messageGroup: ChatMessage[], groupIndex: number) => {
                    const isSender: boolean = messageGroup[0]?.sender_id === user?.id;
                    const senderInfo = messageGroup[0]?.profiles;

                    return (
                      <main
                        className={`group mt-4 flex w-full items-end gap-2 ${isSender ? "flex-row-reverse justify-end" : "justify-start"}`}
                        key={groupIndex}
                      >
                        <div 
                          className={`flex w-full flex-row items-end gap-2 ${
                            groupIndex === groupedMessages.length - 1 ? "mb-5" : ""
                          }`} 
                          style={isSender ? { flexDirection: "row-reverse" } : {}}
                        >
                          {/* Avatar image */}
                          <div className="size-10 flex-shrink-0">
                            <Image
                              width={40}
                              height={40}
                              src={
                                senderInfo?.avatar_url
                                  ? `https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${senderInfo.avatar_url}`
                                  : DEFAULT_AVATAR
                              }
                              alt={`${senderInfo?.username || "User"}'s profile`}
                              className="size-10 rounded-full"
                            />
                          </div>

                          {/* Username | Date&Time | Messages */}
                          <div className="flex w-full flex-col">
                            <div
                              className="flex w-full items-center gap-2 text-sm font-medium text-white/75"
                              style={isSender ? { marginLeft: "auto", flexDirection: "row-reverse" } : {}}
                            >
                              <p>{senderInfo?.username}</p>
                              <div className="hidden group-hover:block">{<MessageTimestamp date={messageGroup[0]?.created_at} />}</div>
                            </div>

                            <article className={`group w-full`}>
                              {messageGroup.map((message: ChatMessage, messageIndex: number) => {
                                const isFirstMessage = messageIndex === 0;
                                const isLastMessage = messageIndex === messageGroup.length - 1;
                                const isMiddleMessage = !isFirstMessage && !isLastMessage;

                                const borderRadiusClass = () => {
                                  if (messageGroup.length === 1) return "rounded-[1.25rem]";
                                  if (isFirstMessage) return "rounded-t-[1.25rem] rounded-b-[4px]";
                                  if (isLastMessage) return "rounded-t-[4px] rounded-b-[1.25rem]";
                                  if (isMiddleMessage) return "rounded-[4px]";
                                  return "";
                                };

                                return (
                                  <div className="relative group/small" key={message.id}>
                                    <div
                                      className={`relative my-[2px] w-fit max-w-[75%] bg-blackLight px-3 py-2 
                                        ${isSender ? "ml-auto !rounded-l-[1.25rem] bg-primary" : "mr-auto !rounded-r-[1.25rem]"} 
                                        ${borderRadiusClass()}`}
                                      style={{ wordBreak: "break-word" }}
                                    >
                                      {/* Message reaction buttons - always visible for active message */}
                                      <div
                                        className={`absolute top-1/2 -translate-y-1/2 flex gap-2 px-2 z-10
                                          ${isSender ? "right-full -translate-x-2" : "left-full translate-x-2"}
                                          ${activeEmojiMessageId === message.id ? "" : "group-hover/small:flex hidden"}`}
                                      >
                                        <div
                                          className="emoji-trigger cursor-pointer opacity-75 hover:opacity-100 rounded-full"
                                          onMouseDown={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                          }}
                                          onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            shouldPreventScroll.current = true;
                                            handleEmojiClick(message.id);
                                          }}
                                        >
                                          <EmojiReaction message_id={message.id} />
                                        </div>
                                        <button 
                                          type="button" 
                                          className="cursor-pointer opacity-75 hover:opacity-100"
                                          onMouseDown={(e) => e.preventDefault()}
                                          onClick={(e) => {
                                            e.preventDefault();
                                            e.stopPropagation();
                                            setReplyToMessage(message);
                                          }}
                                        >
                                          <ReplyIcon />
                                        </button>
                                        <Dropdown>
                                          <DropdownTrigger>
                                            <button className="cursor-pointer">
                                              <HiDotsHorizontal className="text-2xl text-white/75 hover:text-white" />
                                            </button>
                                          </DropdownTrigger>
                                          <DropdownMenu aria-label="Message actions" className="rounded-xl border border-white/10 bg-black">
                                            <DropdownItem
                                              key="edit"
                                              className="rounded-xl text-white hover:bg-blackLighter"
                                              onClick={() => {
                                                onOpen2();
                                                setActionMessage(message);
                                              }}
                                            >
                                              Edit Message
                                            </DropdownItem>

                                            <DropdownItem
                                              key="delete"
                                              className="rounded-xl text-danger hover:bg-blackLighter"
                                              onClick={() => {
                                                onOpen();
                                                setActionMessage(message);
                                              }}
                                              // @ts-expect-error
                                              isVisible={message.sender_id === user?.id}
                                            >
                                              Delete Message
                                            </DropdownItem>
                                          </DropdownMenu>
                                        </Dropdown>
                                      </div>

                                      <div className="whitespace-pre-wrap text-white">
                                        {message.reply_to && (
                                          <article
                                            className={`-mx-1 -mt-0.5 mb-1.5 flex items-center rounded-t-2xl rounded-b-lg p-2 pl-0 text-sm text-white/75 ${isSender ? "border-blackLight bg-blackLight/50" : "border-primary bg-primary/50"}`}
                                          >
                                            {isSender ? (
                                              <ReplyMessage messageID={message.reply_to} className="text-white" />
                                            ) : (
                                              <ReplyMessage messageID={message.reply_to} className="" />
                                            )}
                                          </article>
                                        )}
                                        <MessageWithReadMore text={message.content} isEdit={message.is_edit} isSender={isSender}/>
                                        {message.is_edit && <p className="text-xs text-white/50">(Edited)</p>}
                                      </div>
                                      <MessageReactions message_id={message.id} isSender={isSender}/>
                                    </div>
                                  </div>
                                );
                              })}
                            </article>
                          </div>
                        </div>
                      </main>
                    );
                  })
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-white/50">No messages yet</p>
                  </div>
                )}

                <div ref={chatEndRef} className="h-1" />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="flex h-full items-center justify-center">
          <p className="my-4 text-center text-3xl text-white/50">Select a chat to start messaging</p>
        </div>
      )}

      {/* Message Action Modals */}
      <DeleteAlert isOpen={isOpen} onOpen={onOpen} onOpenChange={onOpenChange} />
      <EditAlert isOpen={isOpen2} onOpen={onOpen2} onOpenChange={onOpenChange2} />
    </div>
  );
}