"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";

import styles from "@/app/ui/styles.module.css";

// Icons
import { BiChevronDown, BiPlus } from "react-icons/bi";
import { EmojiIcon, ReplyIcon } from "../../components/MessagesIcons";
import { HiDotsHorizontal } from "react-icons/hi";
import { MdOutlineGifBox } from "react-icons/md";

// Components
import MessagesNav from "../../components/MessagesNav";
import MessageWithReadMore from "../../components/MessageWithReadMore";
import EmojiPicker from "../../components/EmojiPicker";

export default function Messages({ params }) {
  const supabase = createClient();
  const [senderInfo, setSenderInfo] = useState({});
  const [recipientInfo, setRecipientInfo] = useState({});
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState({
    message: "",
    images: [],
    videos: [],
  });
  const [state, setState] = useState({
    loading: false,
    disabled: false,
    error: undefined,
  });

  const [showMessageHover, setShowMessageHover] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [showScrollButton, setShowScrollButton] = useState(false);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "instant" });
  };

  const inputRef = useRef(null);
  const chatContainerRef = useRef(null);
  const chatEndRef = useRef(null);
  const isFirstMessageLoadCompleted = useRef(false);

  const intervalRef = useRef(null);
  const connectionSpeedRef = useRef(3000); // Initial interval is set to 3 seconds

  const getUsersInfo = async () => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;

      const { data: senderData, error: senderError } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      if (senderError) throw senderError;

      const { data: recipientData, error: recipientError } = await supabase.from("profiles").select("*").eq("username", params.username).single();
      if (recipientError) throw recipientError;

      setSenderInfo(senderData);
      setRecipientInfo(recipientData);
    } catch (error) {
      console.error(error);
    }
  };

  const getMessages = async () => {
    try {
      const start = Date.now();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;

      const { data: senderMessagesData, error: senderMessagesError } = await supabase
        .from("messages")
        .select("*")
        .eq("sender_id", user.id)
        .eq("recipient_id", recipientInfo.id)
        .order("created_at", { ascending: true });
      if (senderMessagesError) throw senderMessagesError;

      const { data: recipientMessagesData, error: recipientMessagesError } = await supabase
        .from("messages")
        .select("*")
        .eq("sender_id", recipientInfo.id)
        .eq("recipient_id", user.id)
        .order("created_at", { ascending: true });
      if (recipientMessagesError) throw recipientMessagesError;

      const allMessages = [...(senderMessagesData || []), ...(recipientMessagesData || [])].sort(
        (a, b) => new Date(a.created_at) - new Date(b.created_at),
      );
      setMessages(allMessages);

      const end = Date.now(); // End time for measuring fetch duration
      const fetchDuration = end - start;

      // Adjust interval based on fetch duration
      connectionSpeedRef.current = Math.min(Math.max(fetchDuration * 2, 1000), 10000); // Between 1 and 10 seconds
      updateFetchInterval(); // Update the interval with the new duration
    } catch (error) {
      console.error(error);
    } finally {
      // After messages load the first time... Scroll to bottom
      if (!isFirstMessageLoadCompleted.current) {
        isFirstMessageLoadCompleted.current = true;
        setTimeout(() => {
          scrollToBottom();
        }, 100);
      }
    }
  };

  const updateFetchInterval = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      getMessages();
    }, connectionSpeedRef.current);
  };

  const sendMessage = async () => {
    inputRef.current.style.height = "24px";

    if (state.disabled || state.loading || newMessage.message.trim() === "") return;

    try {
      setState((prevState) => ({
        ...prevState,
        loading: true,
      }));

      const { data: profileData, error: profileError } = await supabase.from("profiles").select("id").eq("username", params.username).single();
      if (profileError) throw profileError;

      const trimmedMessage = newMessage.message.replace(/^\n+/, "");

      const newMessageObj = {
        sender_id: senderInfo.id,
        recipient_id: profileData?.id,
        content: {
          ...newMessage,
          message: trimmedMessage,
        },
        created_at: new Date().toISOString(),
        hearted: false,
        thumbs_up: false,
        thumbs_down: false,
      };

      setMessages((prevMessages) => [...prevMessages, newMessageObj].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));

      const { data: messageInfo, error } = await supabase.from("messages").insert([newMessageObj]).select();

      const { data: userMessages, error: userMessagesError } = await supabase
        .from("user_messages")
        .insert([
          {
            message_id: messageInfo[0].id,
            is_read: false,
            sender_id: senderInfo.id,
            recipient_id: profileData.id,
          },
        ])
        .select();
      if (userMessagesError) throw userMessagesError;
      if (error) throw error;

      // Reset the input after sending
      setNewMessage({
        message: "",
        images: [],
        videos: [],
      });
    } catch (error) {
      console.error(error);
    } finally {
      setState((prevState) => ({
        ...prevState,
        loading: false,
      }));
    }
  };

  useEffect(() => {
    getUsersInfo();

    // Focus input field on keydown
    const handleKeyDown = (e) => {
      if (document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
    };

    const handleScroll = () => {
      if (chatContainerRef.current) {
        const { scrollTop, clientHeight, scrollHeight } = chatContainerRef.current;
        const scrolledFromBottom = scrollHeight - scrollTop - clientHeight;

        if (scrolledFromBottom > 500) {
          setShowScrollButton(true);
        } else {
          setShowScrollButton(false);
        }
      }
    };

    if (chatContainerRef.current) {
      chatContainerRef.current.addEventListener("scroll", handleScroll);
    }

    document.addEventListener("keydown", handleKeyDown);

    // Cleanup event listeners on unmount
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (chatContainerRef.current) {
        chatContainerRef.current.removeEventListener("scroll", handleScroll);
      }
    };
  }, []);

  useEffect(() => {
    if (senderInfo.id && recipientInfo.id) {
      getMessages();
      updateFetchInterval();

      return () => clearInterval(intervalRef.current);
    }
  }, [senderInfo.id, recipientInfo.id]);

  const adjustHeight = (textarea) => {
    textarea.style.height = "auto";
    textarea.style.height = textarea.scrollHeight + "px";
  };

  return (
    <div className="sticky top-0 grid h-screen grid-rows-[auto_1fr_auto]">
      <div
        className={`${!showScrollButton ? "pointer-events-none opacity-0" : "opacity-100"} fixed bottom-24 right-5 z-50 rounded-full border border-white/20 bg-blackLight p-2 text-2xl text-white duration-150`}
      >
        <BiChevronDown />
      </div>

      {/* Navbar */}
      <MessagesNav params={params} recipientInfo={recipientInfo} />

      {/* Chat Section */}
      <section ref={chatContainerRef} className={`row-start-2 flex h-full flex-col space-y-1 overflow-y-auto px-5 pb-2 pr-[14px] ${styles.scroll}`}>
        {Array.isArray(messages) &&
          messages.map((message, index) => {
            const prevMessage = messages[index - 1];
            const showAvatarAndTime =
              !prevMessage || new Date(message.created_at) - new Date(prevMessage.created_at) > 300000 || message.sender_id !== prevMessage.sender_id;

            // const isSender = index >= 2 && index <= 5 ? false : true; // For checking both receiver and sender messages
            const isSender = message.sender_id === senderInfo.id;

            return (
              <div
                onPointerEnter={() => setShowMessageHover(index)}
                onPointerLeave={() => setShowMessageHover(null)}
                key={index}
                className={`flex ${isSender ? "justify-start" : "justify-end"} w-full`}
              >
                <div className={`flex items-end gap-2 ${isSender ? "ml-auto flex-row-reverse" : "mr-auto"} w-3/4`}>
                  {isSender && showAvatarAndTime && (
                    <Image
                      width={40}
                      height={40}
                      src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${senderInfo?.avatar_url}`}
                      alt={senderInfo.username}
                      className="size-10 rounded-full"
                    />
                  )}
                  {!isSender && showAvatarAndTime && (
                    <Image
                      width={40}
                      height={40}
                      src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${recipientInfo?.avatar_url}`}
                      alt={recipientInfo.username}
                      className="size-10 rounded-full"
                    />
                  )}
                  <div
                    className={`flex max-w-full flex-col ${isSender && !showAvatarAndTime ? "mr-12" : ""} ${!isSender && !showAvatarAndTime ? "ml-12" : ""}`}
                  >
                    {showAvatarAndTime && (
                      <div className={`mt-3 flex max-w-full items-center gap-2 ${isSender ? "flex-row-reverse" : ""}`}>
                        <p className="mb-1 text-xs font-medium text-white/75">{isSender ? senderInfo.username : recipientInfo.username}</p>
                      </div>
                    )}
                    <div
                      className={`group relative rounded-[1.25rem] bg-blackLight px-3 py-2 ${isSender ? "ml-auto bg-primary" : "mr-auto"}`}
                      style={{ wordBreak: "break-word" }}
                    >
                      {/* Hover */}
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

                      <div className="whitespace-pre-wrap text-white">
                        {message.content && <MessageWithReadMore text={message.content.message} />}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        <div ref={chatEndRef}></div>
      </section>

      {/* Input Section */}
      <section style={{ borderRadius: "25px" }} className="mx-5 mb-5 flex items-end border border-transparent bg-blackLight px-2 py-[6px]">
        <div className="flex gap-2">
          <button>
            <BiPlus className="box-content h-[24px] w-[24px] rounded-full p-1 text-white opacity-75 hover:bg-blackLighter hover:opacity-100" />
          </button>
          <div className="mr-1 w-[2px] rounded-full bg-white/10"></div>
        </div>

        <textarea
          value={newMessage.message}
          onChange={(e) => {
            setNewMessage((prevMessages) => ({
              ...prevMessages,
              message: e.target.value,
            }));
            adjustHeight(e.target);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              sendMessage();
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
  );
}

{
  /* -------- SEND BUTTON ---------
  <button className={`group rounded-full duration-200 ${newMessage.message ? "-rotate-45 bg-white hover:!bg-primary" : "bg-[#15151575]"}`}>
    <svg
      className={`duration-150 ${newMessage.message ? "stroke-black group-hover:stroke-white" : "stroke-white/50 group-hover:stroke-white/50"}`}
      width="35"
      height="35"
      viewBox="0 0 35 35"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M13.8855 12.0006L23.5493 12.2363M23.5493 12.2363L23.785 21.9001M23.5493 12.2363L12.2356 23.5501"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </button>
*/
}
