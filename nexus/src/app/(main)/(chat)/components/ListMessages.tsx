"use client";

import React, { useRef, useEffect, useState } from "react";
import Image from "next/image";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MessageTimestamp from "../../project/[projectname]/[tabname]/components/MessageTimestamp";

import { ChatMessage, useMessage } from "@/lib/store/messages";
import { useUser } from "@/lib/store/user";
import { createClient } from "@/utils/supabase/client";

import { BiChevronDown } from "react-icons/bi";
import { EmojiIcon, ReplyIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import { HiDotsHorizontal } from "react-icons/hi";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, useDisclosure } from "@nextui-org/react";
import { DeleteAlert, EditAlert } from "./MessageActions";

export default function ListMessages({
  chat_id,
}: {
  chat_id: number | null; // Add the chat_id prop: () => Promise<number>;
}) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();
  // const [chat_id, setChatId] = useState<number | null>(null);

  // useEffect(() => {
  //   const initChatId = async () => {
  //     const id = await getChatId();
  //     setChatId(id);
  //   };
  //   initChatId();
  // }, [getChatId]);

  const chatEndRef = useRef() as React.MutableRefObject<HTMLDivElement>;
  const scrollRef = useRef() as React.MutableRefObject<HTMLDivElement>;
  const user = useUser.getState().user;
  const { messages, addMessage, setActionMessage, optimisticIds, optimisticDeleteMessage, optimisticEditMessage } = useMessage((state) => state);

  const [groupedMessages, setGroupedMessages] = useState([]);
  const [showBackToBottomBtn, setShowBackToBottomBtn] = useState(false);

  const supabase = createClient();

  // Function to group messages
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

  useEffect(() => {
    const channel = supabase
      .channel("chat_messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `chat_id=eq.${chat_id}`,
        },
        async (payload: any) => {
          if (!optimisticIds.includes(payload.new.id)) {
            const { error, data } = await supabase.from("profiles").select("id, username, avatar_url").eq("id", payload.new.user_id).single();

            if (error) {
              console.error(error);
            } else {
              const newMessage = {
                ...payload.new,
                profiles: data,
              };

              addMessage(newMessage);

              // Update grouped messages
              //@ts-expect-error
              setGroupedMessages(groupMessages([...messages, newMessage]));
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
          filter: `chat_id=eq.${chat_id}`,
        },
        async (payload: any) => {
          optimisticDeleteMessage(payload.old.id);

          // Update grouped messages
          //@ts-expect-error
          setGroupedMessages(groupMessages(messages.filter((m) => m.id !== payload.old.id)));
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
        async (payload: any) => {
          optimisticEditMessage(payload.new);

          // Update grouped messages
          //@ts-expect-error
          setGroupedMessages(groupMessages(messages.map((m) => (m.id === payload.new.id ? payload.new : m))));
        },
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [messages, chat_id]);

  // Whenever `messages` change, recompute groups
  useEffect(() => {
    //@ts-expect-error
    setGroupedMessages(groupMessages(messages));
  }, [messages]);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    const chatEnd = chatEndRef.current;

    if (scrollContainer && chatEnd) {
      const scrollPosition = scrollContainer.scrollTop + scrollContainer.offsetHeight;
      const isAtBottom = scrollPosition >= scrollContainer.scrollHeight - 100;

      if (isAtBottom) {
        chatEnd.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [messages, chatEndRef]);

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    const chatEnd = chatEndRef.current;

    if (scrollContainer && chatEnd) {
      const scrollPosition = scrollContainer.scrollTop + scrollContainer.offsetHeight;
      const isAtBottom = scrollPosition >= scrollContainer.scrollHeight - 100;

      if (isAtBottom) {
        chatEnd.scrollIntoView({ behavior: "smooth" });
      }
    }
  }, [messages, chatEndRef]);

  const handleOnScroll = () => {
    const scrollContainer = scrollRef.current;
    const chatEnd = chatEndRef.current;
    if (scrollContainer && chatEnd) {
      const scrollPosition = scrollContainer.scrollTop + scrollContainer.offsetHeight;
      const isAtBottom = scrollPosition >= scrollContainer.scrollHeight - 100;
      const isScrolled = !isAtBottom;
      if (isAtBottom) {
        chatEnd.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  const renderSkeleton = () => (
    <div className="animate-pulse space-y-4">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex items-center space-x-4">
          <div className="h-10 w-10 rounded-full bg-blackLighter"></div>
          <div className="flex-1 space-y-2 py-1">
            <div className="h-4 w-3/4 bg-blackLighter rounded"></div>
            <div className="h-4 w-1/2 bg-blackLighter rounded"></div>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="relative flex-1 overflow-hidden" ref={scrollRef} onScroll={handleOnScroll}>
      {chat_id ? (
        <section className="flex h-full grow flex-col">
          <div className="flex-1 overflow-y-auto">
            <div className="flex h-full flex-col justify-end">
              <div className="scroll mx-5 flex flex-col gap-1 overflow-y-scroll" ref={scrollRef}>
                {groupedMessages.length ? (
                  groupedMessages.map((messageGroup: ChatMessage[], groupIndex: number) => {
                    const isSender = messageGroup[0]?.sender_id === user?.id;
                    const senderInfo = messageGroup[0]?.profiles;

                    return (
                      <main
                        className={`group mt-4 flex w-full items-end gap-2 ${isSender ? "flex-row-reverse justify-end" : "justify-start"}`}
                        key={groupIndex}
                      >
                        <div className="flex w-full flex-col">
                          <div className="flex items-center gap-2" style={isSender ? { flexDirection: "row-reverse" } : {}}>
                            <Image
                              width={40}
                              height={40}
                              src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${senderInfo?.avatar_url}`}
                              alt={senderInfo?.username + "prf"}
                              className="size-10 rounded-full"
                            />

                            <div
                              className="mt-1 flex w-full items-center gap-2 text-sm font-medium text-white/80"
                              style={isSender ? { marginLeft: "auto", flexDirection: "row-reverse" } : {}}
                            >
                              <p>{senderInfo?.username}</p>
                              <div className="hidden group-hover:block">{<MessageTimestamp date={messageGroup[0]?.created_at} />}</div>
                            </div>
                          </div>

                          <article className={`group mt-1 w-full`}>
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
                                <div className="group/small">
                                  <div
                                    className={`relative my-[2px] w-fit max-w-[75%] bg-blackLight px-3 py-2 ${isSender ? "ml-auto !rounded-l-[1.25rem] bg-primary" : "mr-auto !rounded-r-[1.25rem]"} ${borderRadiusClass()}`}
                                    style={{ wordBreak: "break-word" }}
                                  >
                                    <div
                                      className={`absolute top-1/2 hidden -translate-y-1/2 gap-2 px-2 group-hover/small:flex ${isSender ? "right-full -translate-x-2" : "left-full translate-x-2"}`}
                                    >
                                      <button className="cursor-pointer opacity-75 hover:opacity-100">
                                        <EmojiIcon />
                                      </button>
                                      <button className="cursor-pointer opacity-75 hover:opacity-100">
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
                                            key="delete"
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
                                          >
                                            Delete Message
                                          </DropdownItem>
                                        </DropdownMenu>
                                      </Dropdown>
                                    </div>

                                    <div className="whitespace-pre-wrap text-white">
                                      <MessageWithReadMore text={message.content} isEdit={message.is_edit} />
                                      {message.is_edit && <p className="text-xs text-white/50">(Edited)</p>}
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </article>
                        </div>
                      </main>
                    );
                  })
                ) : (
                  renderSkeleton()
                )}

                <div
                  onClick={() => {
                    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
                  }}
                  className={`${showBackToBottomBtn ? "" : "pointer-events-none opacity-0"} fixed bottom-20 right-6 z-50 cursor-pointer rounded-full border border-white/20 bg-blackLight p-2 text-2xl text-white duration-150`}
                >
                  <BiChevronDown />
                </div>

                <div className="-mt-2" ref={chatEndRef} />
              </div>

              <DeleteAlert isOpen={isOpen} onOpenChange={onOpenChange} />
              <EditAlert isOpen={isOpen2} onOpen={onOpen2} onOpenChange={onOpenChange2} />
            </div>
          </div>
        </section>
      ) : (
        <div>Loading chat...</div>
      )}
    </div>
  );
}
