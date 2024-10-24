"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";

import ConvertUserInfo from "../components/convertUserInfo";
import { MdOutlineGifBox } from "react-icons/md";
import { BiChevronDown, BiPlus } from "react-icons/bi";

import styles from "@/app/ui/styles.module.css";
import { EmojiIcon, ReplyIcon, UserIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import { HiDotsHorizontal } from "react-icons/hi";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MembersList from "../components/internalMembersList";

export default function ProjectMessaging({ prjName }) {
  const supabase = createClient();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [user, setUser] = useState(null);

  const [showMessageHover, setShowMessageHover] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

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
      // Update messages only if there are new ones
      setMessages((currentMessages) => {
        if (data.length !== currentMessages.length) {
          return data;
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
        <main style={{ height: "calc(100vh - 68px)" }} className={`relative flex-1 overflow-y-auto ${styles.scroll}`}>
          <section ref={chatContainerRef} className={`row-start-2 flex flex-col gap-1 px-5 pb-2 pr-[14px]`}>
            {Array.isArray(messages) &&
              messages.map((message, index) => {
                const userID = user?.id;
                const messageUserID = message.user_id;
                const isSender = userID === messageUserID;

                const prevMessage = messages[index - 1];
                const showAvatarAndTime =
                  !prevMessage ||
                  new Date(message.created_at) - new Date(prevMessage.created_at) > 300000 ||
                  message.sender_id !== prevMessage.sender_id;

                return (
                  <div
                    key={index}
                    onPointerEnter={() => setShowMessageHover(index)}
                    onPointerLeave={() => setShowMessageHover(null)}
                    className={`flex ${isSender ? "justify-start" : "justify-end"} w-full`}
                  >
                    <div className={`flex items-end gap-2 ${isSender ? "ml-auto flex-row-reverse" : "mr-auto"} w-3/4`}>
                      {showAvatarAndTime && <ConvertUserInfo user_id={messageUserID} />}

                      <div
                        className={`flex max-w-full flex-col ${isSender && !showAvatarAndTime ? "mr-12" : ""} ${!isSender && !showAvatarAndTime ? "ml-12" : ""}`}
                      >
                        {showAvatarAndTime && (
                          <div className={`mt-3 flex max-w-full items-center gap-2 ${isSender ? "flex-row-reverse" : ""}`}>
                            <p className="mb-1 text-xs font-medium text-white/75">
                              <ConvertUserInfo getNameOnly user_id={messageUserID} />
                            </p>
                          </div>
                        )}
                        <div
                          className={`group relative rounded-[1.25rem] bg-blackLight px-3 py-2 ${isSender ? "ml-auto bg-primary" : "mr-auto"}`}
                          style={{ wordBreak: "break-word" }}
                        >
                          {showMessageHover === index && (
                            <div
                              className={`absolute top-1/2 flex -translate-y-1/2 gap-2 px-2 ${isSender ? "right-full -translate-x-2" : "left-full translate-x-2"}`}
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
                          )}

                          <div className="whitespace-pre-wrap text-white">{message.content && <MessageWithReadMore text={message.content} />}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

            <div ref={chatEndRef}></div>
          </section>

          {/* Input Section */}
          <div className="sticky bottom-0 flex justify-center bg-black py-[10px]">
            <section
              style={{ borderRadius: "25px", width: "calc(100% - 40px)" }}
              className="flex items-start border border-black bg-blackLight px-2 py-[6px]"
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

        {showMemberList && (
          <aside
            className={`sticky top-0 z-0 ml-auto h-full w-72 overflow-x-hidden overflow-y-scroll border-l border-l-blackLight bg-black p-5 text-white ${styles.scroll}`}
          >
            <MembersList isExpandable={false} showTitle={false} />
          </aside>
        )}
      </div>
    </div>
  );
}
