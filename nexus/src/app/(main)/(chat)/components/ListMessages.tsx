"use client";
import React, { useRef, useEffect } from "react";
import Image from "next/image";
import { EmojiIcon, ReplyIcon, OpenMemberListIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import { HiDotsHorizontal } from "react-icons/hi";
import { BiChevronDown } from "react-icons/bi";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MessageTimestamp from "../../project/[projectname]/[tabname]/components/MessageTimestamp";

import { Imessage, useMessage } from "@/lib/store/messages";
import { useUser } from "@/lib/store/user";
import { createClient } from "@/utils/supabase/client";

import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem, useDisclosure } from "@nextui-org/react";
import { DeleteAlert, EditAlert } from "./MessageActions";

export default function ListMessages({
  identifier,
  isMessage,
  isProjectChat,
  isDiscussion,
}: {
  identifier: string;
  isMessage: boolean;
  isProjectChat: boolean;
  isDiscussion: boolean;
}) {
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const { isOpen: isOpen2, onOpen: onOpen2, onOpenChange: onOpenChange2 } = useDisclosure();

  const chatEndRef = useRef() as React.MutableRefObject<HTMLDivElement>;
  const scrollRef = useRef() as React.MutableRefObject<HTMLDivElement>;
  const user = useUser.getState().user;
  const { messages, addMessage, setActionMessage, optimisticIds, optimisticDeleteMessage, optimisticEditMessage } = useMessage((state) => state);
  // console.log("Optimistic ids: ", optimisticIds);
  // const addMessage = useMessage((state) => state.addMessage);

  const supabase = createClient();

  useEffect(() => {
    const channel = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        async (payload) => {
          // console.log("Change recieved", payload);
          // console.log("Optimistic ids 2: ", optimisticIds);
          if (!optimisticIds.includes(payload.new.id)) {
            const { error, data } = await supabase.from("profiles").select("id, username, avatar_url").eq("id", payload.new.user_id).single();
            if (error) {
              console.error(error);
            } else {
              const newMessage = {
                ...payload.new,
                profiles: data,
              };
              // @ts-expect-error
              addMessage(newMessage as Imessage);
              // console.log("Optimistic ids 3: ", optimisticIds);
            }
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "messages",
        },
        async (payload) => {
          // console.log("Change recieved", payload);
          optimisticDeleteMessage(payload.old.id);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
        },
        async (payload) => {
          console.log("Change recieved", payload);
          optimisticEditMessage(payload.new as Imessage);
        },
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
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
  }, [messages]);

  const handleOnScroll = () => {
    const scrollContainer = scrollRef.current;
    const chatEnd = chatEndRef.current;
    console.log("scroll");
    if (scrollContainer && chatEnd) {
      const scrollPosition = scrollContainer.scrollTop + scrollContainer.offsetHeight;
      const isAtBottom = scrollPosition >= scrollContainer.scrollHeight - 100;
      const isScrolled = !isAtBottom;
      console.log("Is scrolled: ", isScrolled);
      if (isAtBottom) {
        chatEnd.scrollIntoView({ behavior: "smooth" });
      }
    }
  };

  return (
    <div className="relative flex-1 overflow-hidden" ref={scrollRef} onScroll={handleOnScroll}>
      <section className="flex h-full grow flex-col">
        <div className="flex-1 overflow-y-auto">
          <div className="flex h-full flex-col justify-end">
            <div className="scroll mx-5 flex flex-col gap-1 overflow-y-scroll py-5" ref={scrollRef}>
              {messages.map((messageGroup, groupIndex) => {
                // Check if messageGroup has elements
                // console.log("MessageGroup: ", messageGroup);
                if (messageGroup !== null) {
                  // @ts-expect-error

                  const isSender = messageGroup?.user_id === user?.id;
                  // console.log("isSender: ", isSender);
                  let senderInfo: any = [];
                  let recipientInfo: any = [];
                  // @ts-expect-error

                  if (messageGroup?.user_id === user?.id) {
                    // @ts-expect-error

                    senderInfo = messageGroup?.profiles;
                  } else {
                    // @ts-expect-error

                    recipientInfo = messageGroup?.profiles;
                  }

                  const isFirstMessage = groupIndex === 0;
                  const isLastMessage = groupIndex === messageGroup.length - 1;
                  const isMiddleMessage = !isFirstMessage && !isLastMessage;

                  const borderRadiusClass = () => {
                    if (messageGroup.length === 1) {
                      // Single message - normal round all sides
                      return "rounded-[1.25rem]";
                    }

                    if (isFirstMessage) {
                      // First message in the group
                      return "rounded-t-[1.25rem] rounded-b-[4px]";
                    }

                    if (isLastMessage) {
                      // Last message in the group
                      return "rounded-t-[4px] rounded-b-[1.25rem]";
                    }

                    if (isMiddleMessage) {
                      // Middle message(s)
                      return "rounded-[4px]";
                    }
                    return "";
                  };
                  // const senderInfo = messageGroup[0]?.user_id === user?.id &&

                  return (
                    <article
                      className={`group flex w-full items-end gap-2 ${isSender ? "flex-row-reverse justify-end" : "justify-start"}`}
                      key={groupIndex}
                    >
                      {/* Avatar */}
                      <Image
                        width={40}
                        height={40}
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${isSender ? senderInfo?.avatar_url : recipientInfo?.avatar_url}`}
                        alt={isSender ? senderInfo?.username + "prf" : recipientInfo?.username + "prf"}
                        className="size-10 rounded-full"
                      />

                      {/* Username */}
                      <div className="flex w-full flex-col">
                        <div
                          className="mt-1 flex items-center gap-2 text-sm font-medium text-white/80"
                          style={isSender ? { marginLeft: "auto", flexDirection: "row-reverse" } : {}}
                        >
                          <p>{isSender ? senderInfo?.username : recipientInfo?.username}</p>
                          <div className="hidden group-hover:block">
                            {/* Check if messageGroup has elements before accessing created_at */}
                            {/* @ts-expect-error*/}
                            {messageGroup && <MessageTimestamp date={messageGroup?.created_at} />}
                          </div>
                        </div>

                        {/* Messages */}
                        <div className={`flex w-full flex-col`}>
                          <div className="group/small mt-1 w-full">
                            <div
                              className={`relative w-fit max-w-[75%] bg-blackLight px-3 py-2 ${isSender ? "ml-auto !rounded-l-[1.25rem] bg-primary" : "mr-auto !rounded-r-[1.25rem]"} ${borderRadiusClass}`}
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
                                        setActionMessage(messageGroup);
                                      }}
                                    >
                                      Edit Message
                                    </DropdownItem>
                                    <DropdownItem
                                      key="delete"
                                      className="rounded-xl text-danger hover:bg-blackLighter"
                                      onClick={() => {
                                        onOpen();

                                        setActionMessage(messageGroup);
                                      }}
                                    >
                                      Delete Message
                                    </DropdownItem>
                                  </DropdownMenu>
                                </Dropdown>
                              </div>

                              <div className="whitespace-pre-wrap text-white">
                                {/* @ts-expect-error*/}
                                <MessageWithReadMore text={messageGroup.content} isEdit={messageGroup.is_edit} />
                                {/* @ts-expect-error*/}

                                {messageGroup.is_edit && <p className="text-xs text-white/50">(Edited)</p>}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                }
                return null; // or some fallback UI
              })}
              {/* <div className="absolute bottom-14 right-1/2">
                <BiChevronDown className="mx-auto flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border bg-primary text-[25px] text-blackLighter transition-all hover:scale-105" />
              </div> */}
              <div className="-mt-2" ref={chatEndRef} />
            </div>
            <DeleteAlert isOpen={isOpen} onOpenChange={onOpenChange} />
            <EditAlert isOpen={isOpen2} onOpen={onOpen2} onOpenChange={onOpenChange2} />
          </div>
        </div>
      </section>
    </div>
  );
}
