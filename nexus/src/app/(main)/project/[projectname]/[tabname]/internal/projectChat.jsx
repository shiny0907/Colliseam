"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";

import ConvertUserInfo from "../components/convertUserInfo";
import MessageTimestamp from "../components/MessageTimestamp";
import { MdOutlineGifBox } from "react-icons/md";
import { BiChevronDown, BiPlus } from "react-icons/bi";

import { EmojiIcon, ReplyIcon, UserIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import { HiDotsHorizontal } from "react-icons/hi";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MembersList from "../components/internalMembersList";

import styles from "@/app/ui/styles.module.css";

export default function ProjectMessaging({ prjName }) {
  const supabase = createClient();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [user, setUser] = useState(null);

  const [showPicker, setShowPicker] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const isFirstMessageLoadCompleted = useRef(false);

  const scrollToBottom = (behavior = "instant") => {
    chatEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    const initialize = async () => {
      try {
        // Fetch user data
        const {
          data: { user: userr },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError) throw userError;
        setUser(userr);

        // Fetch messages and subscribe to real-time updates
        // {projectName}_project_groupchat
        fetchMessages();
        const channel = supabase
          .channel("public:groupchattest")
          .on("postgres_changes", { event: "INSERT", schema: "public", table: "groupchattest" }, (payload) => {
            setMessages((current) => [...current, payload.new]);
          })
          .subscribe();

        // Set up periodic message fetching
        const intervalId = setInterval(fetchMessages, 1000);

        // Cleanup function for channel and interval
        return () => {
          supabase.removeChannel(channel);
          clearInterval(intervalId);
        };
      } catch (error) {
        console.error("Error fetching user or subscribing to messages:", error);
      }
    };

    // Focus input field on keydown
    const handleKeyDown = () => {
      if (document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
    };

    // Show/hide scroll back down button
    const handleScrollBackDownBtn = () => {
      if (chatContainerRef.current) {
        const { scrollTop, clientHeight, scrollHeight } = chatContainerRef.current;
        const scrolledFromBottom = scrollHeight - scrollTop - clientHeight;

        setShowScrollButton(scrolledFromBottom > 500);
      }
    };

    // Initialize user, messages, and subscriptions
    initialize();

    // Add event listeners for keyboard and scroll
    document.addEventListener("keydown", handleKeyDown);
    if (chatContainerRef.current) {
      chatContainerRef.current.addEventListener("scroll", handleScrollBackDownBtn);
    }

    // Cleanup event listeners and subscriptions
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (chatContainerRef.current) {
        chatContainerRef.current.removeEventListener("scroll", handleScrollBackDownBtn);
      }
    };
  }, []);

  async function fetchMessages() {
    const { data, error } = await supabase.from("groupchattest").select("*").order("created_at", { ascending: true });

    if (error) {
      console.error("Error fetching messages:", error);
    } else {
      // Group messages based on user_id and time difference
      const groupedMessages = [];
      let currentGroup = [];

      data.forEach((message, index) => {
        const prevMessage = data[index - 1];
        const timeDifference = prevMessage ? new Date(message.created_at) - new Date(prevMessage.created_at) : 0;
        const isDifferentSender = !prevMessage || message.user_id !== prevMessage.user_id;
        const isTimeGapExceeded = timeDifference > 300000;

        // If sender changes or time gap is exceeded, push the current group and start a new one
        if (isDifferentSender || isTimeGapExceeded) {
          if (currentGroup.length > 0) {
            groupedMessages.push(currentGroup);
          }
          currentGroup = [message]; // Start new group
        } else {
          currentGroup.push(message); // Add message to the current group
        }

        // If it's the last message, push the remaining group
        if (index === data.length - 1 && currentGroup.length > 0) {
          groupedMessages.push(currentGroup);
        }
      });

      // Update messages only if there are new ones
      setMessages((currentMessages) => {
        if (groupedMessages.flat().length !== currentMessages.length) {
          return groupedMessages;
        }
        console.log("fetched");
        if (!isFirstMessageLoadCompleted.current) {
          isFirstMessageLoadCompleted.current = true;
          setTimeout(() => {
            scrollToBottom();
          }, 200);
        }
        return currentMessages;
      });
    }
  }

  async function sendMessage(e) {
    inputRef.current.style.height = "25px";
    setNewMessage("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!newMessage.trim() || !user) return;
    const { data, error } = await supabase.from("groupchattest").insert({ content: newMessage, user_id: user.id });

    if (error) {
      console.error("Error inserting message:", error);
    }
  }

  const [showMemberList, setShowMemberList] = useState(true);

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <div
        onClick={() => scrollToBottom("smooth")}
        className={`${!showScrollButton ? "pointer-events-none opacity-0" : "opacity-100"} fixed bottom-24 right-5 z-50 cursor-pointer rounded-full border border-white/20 bg-blackLight p-2 text-2xl text-white duration-150`}
      >
        <BiChevronDown />
      </div>

      {/* Navbar */}
      <nav className="flex justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
        <h1 className="text-lg font-bold">Chat</h1>
        <button onClick={() => setShowMemberList((prev) => !prev)}>
          <UserIcon size={25} />
        </button>
      </nav>

      {/* Chat Section */}
      <div className="flex">
        <main style={{ height: "calc(100vh - 69px)" }} className={`relative flex-1 overflow-y-auto px-5 ${styles.scroll}`}>
          <section ref={chatContainerRef} className={`row-start-2 mt-5 flex flex-col gap-1 pb-5`}>
            {Array.isArray(messages) &&
              messages.map((messageGroup, groupIndex) => {
                const userID = user?.id;
                const messageUserID = messageGroup[0].user_id;
                const isSender = userID === messageUserID;

                return (
                  <article
                    className={`group flex w-full items-end gap-2 ${isSender ? "flex-row-reverse justify-end" : "justify-start"} }`}
                    key={groupIndex}
                  >
                    <ConvertUserInfo user_id={messageUserID} />

                    {/* Username */}
                    <div className="flex w-full flex-col">
                      <div
                        className="mt-1 flex items-center gap-2 text-sm font-medium text-white/80"
                        style={isSender ? { marginLeft: "auto", flexDirection: "row-reverse" } : {}}
                      >
                        <ConvertUserInfo getNameOnly user_id={messageUserID} className={"text-white/75"} />
                        <div className="hidden group-hover:block">
                          <MessageTimestamp date={messageGroup[0].created_at} />
                        </div>
                      </div>

                      {/* Messages */}
                      <div className={`flex w-full flex-col`}>
                        {messageGroup.map((message, index) => {
                          const isFirstMessage = index === 0;
                          const isLastMessage = index === messageGroup.length - 1;
                          const isMiddleMessage = !isFirstMessage && !isLastMessage;

                          const borderRadiusClass = (() => {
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
                          })();

                          return (
                            <div className="group/small mt-1 w-full" key={index}>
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
                                  <button className="cursor-pointer">
                                    <HiDotsHorizontal className="text-2xl text-white/75 hover:text-white" />
                                  </button>
                                </div>

                                <div className="whitespace-pre-wrap text-white">
                                  {message.content && <MessageWithReadMore text={message.content} />}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </article>
                );
              })}

            <div ref={chatEndRef}></div>
          </section>

          {/* Input Section */}
          <div className="sticky bottom-0 flex justify-center bg-black pb-5">
            <section style={{ borderRadius: "25px", width: "100%" }} className="flex items-start border border-black bg-blackLight px-2 py-[6px]">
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

                  // Adjust height
                  e.target.style.height = "auto";
                  e.target.style.height = e.target.scrollHeight + "px";

                  // Scroll down as we enter if user is at the bottom
                  if (chatContainerRef.current) {
                    const { scrollTop, clientHeight, scrollHeight } = chatContainerRef.current;
                    const scrolledFromBottom = scrollHeight - scrollTop - clientHeight;

                    if (scrolledFromBottom < 200) {
                      scrollToBottom();
                    }
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    if (newMessage.trim()) {
                      e.preventDefault();
                      sendMessage(e);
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
          </div>
        </main>

        {showMemberList && <MembersList isExpandable={false} showTitle={false} />}
      </div>
    </div>
  );
}
