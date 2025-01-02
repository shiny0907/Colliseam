"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from "next/navigation";

import ConvertUserInfo from "@/app/(main)/project/[projectname]/[tabname]/components/convertUserInfo";
import ConvertIDToMessage from "@/app/(main)/project/[projectname]/[tabname]/components/ConvertIDToMessage";
import MessageTimestamp from "@/app/(main)/project/[projectname]/[tabname]/components/MessageTimestamp";
import { MdOutlineGifBox } from "react-icons/md";
import { BiChevronDown, BiPlus } from "react-icons/bi";

import { EmojiIcon, ReplyIcon, OpenMemberListIcon } from "@/app/(main)/(messages)/messages/components/MessagesIcons";
import { HiDotsHorizontal } from "react-icons/hi";
import EmojiPicker from "@/app/(main)/(messages)/messages/components/EmojiPicker";
import MessageWithReadMore from "@/app/(main)/(messages)/messages/components/MessageWithReadMore";
import MembersList from "@/app/(main)/project/[projectname]/[tabname]/components/internalMembersList";
import { Dropdown, DropdownTrigger, DropdownMenu, DropdownItem } from "@nextui-org/react";

import styles from "@/app/ui/styles.module.css";
import { addMemberToDiscussionTable } from "@/utils/processes/discussionFunctions";
import { getUsernameByID } from "@/utils/processes/profileFunctions";

export default function DiscussionChat({ params }) {
  const supabase = createClient();
  const pathname = usePathname();
  let path = pathname.split("/");
  let tableName = path[2] + "_" + path[3] + "_" + path[4].split("?")[0] + "_" + params.discussionname + "_" + "discussion";
  const projectName = pathname.split("/")[2];
  const categoryName = pathname.split("/")[3];
  const channelName = pathname.split("/")[4].replace(/%20/g, " ");
  //   console.log(tableName);

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [user, setUser] = useState(null);
  const [showMemberList, setShowMemberList] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [userAdded, setUserAdded] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyingMessage, setReplyingMessage] = useState(null);
  const [replyingInfo, setReplyingInfo] = useState({
    messageID: null,
    senderID: null,
    recipientID: null,
  });

  const intervalRef = useRef(null);
  const connectionSpeedRef = useRef(500); // Initial interval is set to 500ms
  const lastFetchTimeRef = useRef(Date.now());

  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const adjustFetchInterval = (fetchDuration) => {
    // Base the interval on how long it takes to fetch messages
    // Minimum 500ms, maximum 2000ms
    const newInterval = Math.min(Math.max(fetchDuration * 2, 500), 2000);
    connectionSpeedRef.current = newInterval;
  };

  const scrollToBottom = (behavior = "smooth") => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight + 5,
        behavior,
      });
      // console.log('Scroll Height',chatContainerRef.current.scrollHeight);
    }
  };

  async function fetchMessages() {
    const fetchStart = Date.now();

    try {
      const { data, error } = await supabase.from(`${tableName}`).select("*").order("created_at", { ascending: true });

      if (error) {
        console.error("Error fetching messages:", error);
        return;
      }

      // If data is null or empty, set empty messages array
      if (!data || data.length === 0) {
        setMessages([]);
        return;
      }

      const groupedMessages = [];
      let currentGroup = [];

      data.forEach((message, index) => {
        const prevMessage = data[index - 1];
        const timeDifference = prevMessage ? new Date(message.created_at) - new Date(prevMessage.created_at) : 0;
        const isDifferentSender = !prevMessage || message.user_id !== prevMessage.user_id;
        const isTimeGapExceeded = timeDifference > 300000;

        if (isDifferentSender || isTimeGapExceeded) {
          if (currentGroup.length > 0) {
            groupedMessages.push(currentGroup);
          }
          currentGroup = [message];
        } else {
          currentGroup.push(message);
        }

        if (index === data.length - 1 && currentGroup.length > 0) {
          groupedMessages.push(currentGroup);
        }
      });

      // Calculate fetch duration and adjust interval
      const fetchDuration = Date.now() - fetchStart;
      adjustFetchInterval(fetchDuration);

      setMessages(groupedMessages);
    } catch (error) {
      console.error("Error in fetchMessages:", error);
    }
  }

  useEffect(() => {
    let mounted = true;
    let channel;

    const initialize = async () => {
      try {
        const {
          data: { user: userr },
          error: userError,
        } = await supabase.auth.getUser();
        if (userError) throw userError;
        if (!mounted) return;
        setUser(userr);

        // Check if user is already part of the discussion
        setUserAdded(await checkUserAdded());

        await fetchMessages();
        if (!mounted) return;
        setTimeout(() => {
          scrollToBottom();
        }, 100);

        channel = supabase
          .channel(tableName)
          .on(
            "postgres_changes",
            {
              event: "*",
              schema: "public",
              table: tableName,
            },
            () => {
              if (mounted) {
                fetchMessages();
              }
            },
          )
          .subscribe();

        // Set up dynamic interval
        intervalRef.current = setInterval(() => {
          // Only fetch if enough time has passed based on connection speed
          if (mounted && Date.now() - lastFetchTimeRef.current >= connectionSpeedRef.current) {
            lastFetchTimeRef.current = Date.now();
            fetchMessages();
          }
        }, 100); // Check every 100ms, but fetch based on connectionSpeedRef
      } catch (error) {
        console.error("Error fetching user or subscribing to messages:", error);
      }
    };

    initialize();

    // Cleanup function
    return () => {
      mounted = false;
      if (channel) {
        supabase.removeChannel(channel);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      // Clear any pending timeouts
      clearTimeout(scrollToBottom);
      // Reset all refs
      lastFetchTimeRef.current = 0;
      connectionSpeedRef.current = 500;
      // Reset states
      setMessages([]);
      setNewMessage("");
      setShowScrollButton(false);
      setShowPicker(false);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = () => {
      if (document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
    };

    const handleScrollBackDownBtn = () => {
      if (chatContainerRef.current) {
        const { scrollTop, clientHeight, scrollHeight } = chatContainerRef.current;
        const scrolledFromBottom = scrollHeight - scrollTop - clientHeight;

        setShowScrollButton(scrolledFromBottom > 500);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    if (chatContainerRef.current) {
      chatContainerRef.current.addEventListener("scroll", handleScrollBackDownBtn);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (chatContainerRef.current) {
        chatContainerRef.current.removeEventListener("scroll", handleScrollBackDownBtn);
      }
    };
  }, []);

  const handleScroll = () => {
    if (chatContainerRef.current) {
      const { scrollTop, clientHeight, scrollHeight } = chatContainerRef.current;
      const scrolledFromBottom = scrollHeight - scrollTop - clientHeight;
      setShowScrollButton(scrolledFromBottom > 200);
    }
  };

  useEffect(() => {
    const container = chatContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
      return () => container.removeEventListener("scroll", handleScroll);
    }
  }, []);

  async function sendMessage(e) {
    e.preventDefault(); // Prevent default form submission behavior
    inputRef.current.style.height = "25px"; // Reset input height

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!newMessage.trim() || !user) return;

    try {
      // Create the message object
      const messageData = {
        content: newMessage.trim(),
        user_id: user.id,
        replyingTo: replyingInfo,
      };

      const { error } = await supabase.from(`${tableName}`).insert(messageData);

      if (error) {
        console.error("Error inserting message:", error);
        return;
      }

      // Add user to the discussion
      if (!userAdded) {
        let username = await getUsernameByID(user.id);
        await handleMemberAddition(username);
      }
      setNewMessage("");
      setReplying(false);
      setReplyingInfo(null);

      // Update last fetch time and trigger immediate fetch
      lastFetchTimeRef.current = Date.now();
      await fetchMessages();
      scrollToBottom();
    } catch (error) {
      console.error("Error in sendMessage:", error);
    }
  }

  useEffect(() => {
    const intervalId = setInterval(() => {
      if (Date.now() - lastFetchTimeRef.current >= 1000) {
        // Fetch every second
        lastFetchTimeRef.current = Date.now();
        fetchMessages();
      }
    }, 1000); // Check every second

    return () => clearInterval(intervalId); // Cleanup on unmount
  }, []);

  async function checkUserAdded() {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;

      const username = await getUsernameByID(user.id);

      const { data, error } = await supabase
        .from("project_discussions")
        .select("discussionMembers")
        .eq("identifier", `${projectName}_${categoryName}_${channelName}`)
        .single();
      if (error) {
        console.error("Error fetching discussion members:", error);
        return;
      }
      const discussionMembers = data?.discussionMembers || [];
      const isUserAdded = discussionMembers.includes(username);
      // if true, user is already part of the discussion
      // if false, user is not part of the discussion
      setUserAdded(isUserAdded);
      return isUserAdded;
    } catch (error) {
      console.error("Error in checkUserAdded:", error);
    }
  }

  async function handleMemberAddition(username) {
    try {
      if (!userAdded) {
        await addMemberToDiscussionTable(projectName, categoryName, channelName, username);
        setUserAdded(true);
      }
      console.log("Member added successfully");
    } catch (error) {
      console.error("Error adding member:", error);
    }
  }

  const deleteMessage = async (messageID) => {
    try {
      const { error } = await supabase.from(tableName).delete().eq("id", messageID);

      if (error) {
        console.error("Error deleting message:", error);
        return;
      }

      // Fetch messages to update the UI
      await fetchMessages();
    } catch (error) {
      console.error("Error in deleteMessage:", error);
    }
  };

  const replyMessage = async (messageID, recipientID) => {
    try {
      setReplying(true);

      const { data: profileData, error: profileError } = await supabase.from("profiles").select("username").eq("id", recipientID).single();
      if (profileError) {
        console.log("Error getting profile data from userIDtoUsername:", profileError.message);
        throw profileError;
      }
      if (!profileError) {
        console.log("Profile username:", profileData.username);
        console.log("Username from profile data:", profileData.username);
      }

      // setReplyingMessage(messageID);
      // const fetchedUsername = await getUsernameByID(recipientID);
      // console.log("Fetched Username", fetchedUsername);
      let username = profileData.username;
      console.log("Username", username);
      setReplyingMessage(username);
      console.log("Message", replyingMessage);
      console.log("Starting replyMessage with:", { messageID, recipientID });
      console.log("Using table name:", tableName);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) {
        console.error("Auth error:", userError);
        setReplying(false);
        return;
      }
      console.log("Got user:", user.id);

      const replyInfo = {
        messageID: messageID,
        senderID: user.id,
        recipientID: recipientID,
      };
      console.log("Setting reply info:", replyInfo);
      setReplyingInfo(replyInfo);

      console.log("Reply state:", { replying, replyInfo });
    } catch (error) {
      console.error("Error in replyMessage:", error);
      setReplying(false);
    }
  };

  const cancelReply = () => {
    setReplying(false);
    setReplyingMessage("");
    setReplyingInfo(null);
  };

  return (
    <>
      <div className="flex h-screen flex-col overflow-hidden">
        <div
          onClick={() => scrollToBottom()}
          className={`${!showScrollButton ? "pointer-events-none opacity-0" : "opacity-100"} fixed bottom-20 right-5 z-50 cursor-pointer rounded-full border border-white/20 bg-blackLight p-2 text-2xl text-white duration-150`}
        >
          <BiChevronDown />
        </div>

        <nav className="flex shrink-0 justify-between border-b border-white/10 px-5 py-[1.247rem] text-white">
          <h1 className="text-lg font-bold">{params.discussionname}</h1>
          <button onClick={() => setShowMemberList((prev) => !prev)}>
            <OpenMemberListIcon size={25} />
          </button>
        </nav>

        <div className="relative flex-1 overflow-hidden">
          <section className="flex h-full grow flex-col">
            <div className="flex-1 overflow-y-auto">
              <div className="flex h-full flex-col justify-end">
                <div className="scroll mx-5 flex flex-col gap-1 overflow-y-scroll py-5" ref={chatContainerRef} onScroll={handleScroll}>
                  {Array.isArray(messages) &&
                    messages.map((messageGroup, groupIndex) => {
                      const userID = user?.id;
                      const messageUserID = messageGroup[0].user_id;
                      const isSender = userID === messageUserID;
                      const previousMessagesCount = groupIndex;
                      // console.log("RecipientID",messageGroup[0].replyingTo?.recipientID);

                      return (
                        <article
                          className={`group flex w-full items-end gap-2 ${isSender ? "flex-row-reverse justify-end" : "justify-start"} }`}
                          key={groupIndex}
                        >
                          <div className="flex flex-col items-center justify-center space-y-2">
                            <div
                              style={{ height: previousMessagesCount * 4 }}
                              className={`${messageGroup[0].replyingTo ? "" : "hidden"} bg-translate h-12 w-8 border-b-0 border-t-2 border-blackLighter ${isSender ? "mr-7 rounded-tr-2xl border-l-0 border-r-2" : "ml-7 rounded-tl-2xl border-l-2 border-r-0"}`}
                            />
                            <ConvertUserInfo user_id={messageUserID} />
                          </div>

                          <div className="flex w-full flex-col">
                            <div
                              className="mt-1 flex items-center gap-2 text-sm font-medium text-white/80"
                              style={isSender ? { marginLeft: "auto", flexDirection: "row-reverse" } : {}}
                            >
                              <ConvertUserInfo
                                getNameOnly
                                user_id={messageUserID}
                                className={`${messageGroup[0].replyingTo ? "hidden" : ""} text-white/75`}
                              />
                              <div className="hidden group-hover:block">
                                <MessageTimestamp date={messageGroup[0].created_at} />
                              </div>
                            </div>

                            <div className={`flex w-full flex-col`}>
                              {messageGroup.map((message, index) => {
                                const isFirstMessage = index === 0;
                                const isLastMessage = index === messageGroup.length - 1;
                                const isMiddleMessage = !isFirstMessage && !isLastMessage;

                                const borderRadiusClass = (() => {
                                  if (messageGroup.length === 1) {
                                    return "rounded-[1.25rem]";
                                  }

                                  if (isFirstMessage) {
                                    return "rounded-t-[1.25rem] rounded-b-[4px]";
                                  }

                                  if (isLastMessage) {
                                    return "rounded-t-[4px] rounded-b-[1.25rem]";
                                  }

                                  if (isMiddleMessage) {
                                    return "rounded-[4px]";
                                  }

                                  return "";
                                })();

                                return (
                                  <div className="group/small mt-1 w-full" key={index}>
                                    <div className={`${message.replyingTo ? "" : "hidden"} flex w-full flex-col opacity-70`}>
                                      <div className={`${isSender ? "ml-auto" : ""} mb-2 flex items-center space-x-2`}>
                                        <ConvertUserInfo
                                          user_id={message.replyingTo?.recipientID}
                                          imageSize={15}
                                          className={`${isSender ? "ml-auto" : "mr-auto"} text-white/75`}
                                        />
                                        <ConvertUserInfo
                                          getNameOnly
                                          user_id={message.replyingTo?.recipientID}
                                          className={`${isSender ? "mr-auto" : "ml-auto"} text-sm text-white/75`}
                                        />
                                      </div>
                                      <div // show replied message
                                        className={`${message.replyingTo ? `mb-2 flex` : `hidden`} relative w-fit max-w-[75%] bg-blackLight/75 px-3 py-2 ${isSender ? "ml-auto !rounded-l-[1.25rem]" : "mr-auto !rounded-r-[1.25rem]"} ${borderRadiusClass}`}
                                        style={{ wordBreak: "break-word" }}
                                      >
                                        <ConvertIDToMessage
                                          messageTable={tableName}
                                          messageID={message.replyingTo?.messageID}
                                          className={"bg-blackLight/75"}
                                        />
                                      </div>
                                    </div>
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
                                        <button
                                          onClick={() => {
                                            // replying
                                            replyMessage(message.id, messageUserID);
                                            // setReplyingMessage( getUsernameByID(messageUserID));
                                            console.log("Message User ID", messageUserID);
                                            // console.log('Message User ID',replyingMessage);
                                          }}
                                          className="cursor-pointer opacity-75 hover:opacity-100"
                                        >
                                          <ReplyIcon />
                                        </button>
                                        {isSender && (
                                          <Dropdown>
                                            <DropdownTrigger>
                                              <button className="cursor-pointer">
                                                <HiDotsHorizontal className="text-2xl text-white/75 hover:text-white" />
                                              </button>
                                            </DropdownTrigger>
                                            <DropdownMenu aria-label="Message actions" className="rounded-xl border border-white/10 bg-black">
                                              <DropdownItem
                                                key="delete"
                                                className="rounded-xl text-danger hover:bg-blackLighter"
                                                color=""
                                                onClick={() => deleteMessage(message.id)}
                                              >
                                                Delete Message
                                              </DropdownItem>
                                            </DropdownMenu>
                                          </Dropdown>
                                        )}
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
                  <div className="-mt-2" ref={chatEndRef} />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Input Section - Fixed at bottom */}
        <section
          className={`${replying ? `flex-col space-y-1` : `flex`} mx-5 mb-5 shrink-0 items-start rounded-[25px] border border-black bg-blackLight`}
        >
          <div className={`flex shrink-0 items-start px-3 py-2 ${replying ? `flex h-5` : `hidden`}`}>
            <p className="text-sm text-white">
              Replying to <span className="font-bold">{replyingMessage}</span>
            </p>
            <button onClick={cancelReply} className="ml-auto font-bold text-white hover:text-white/80">
              x
            </button>
          </div>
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

                if (chatContainerRef.current) {
                  const { scrollTop, clientHeight, scrollHeight } = chatContainerRef.current;
                  const scrolledFromBottom = scrollHeight - scrollTop - clientHeight;

                  if (scrolledFromBottom < 200) {
                    scrollToBottom("smooth");
                  }
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  scrollToBottom("smooth");
                  if (newMessage.trim()) {
                    e.preventDefault();
                    sendMessage(e);
                    // setTimeout(() => {
                    scrollToBottom("smooth");
                    // }, 100);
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
        {showMemberList && (
          <MembersList projectName={projectName} categoryName={categoryName} channelName={channelName} setShowMemberList={setShowMemberList} />
        )}
      </div>
    </>
  );
}
