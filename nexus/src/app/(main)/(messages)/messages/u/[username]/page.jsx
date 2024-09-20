"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import Image from "next/image";

import styles from "@/app/ui/styles.module.css";
import { CallIcon, EmojiIcon, UserIcon } from "../../components/MessagesIcons";
import { BiPlus } from "react-icons/bi";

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

  const chatEndRef = useRef(null);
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
      const start = Date.now(); // Start time for measuring fetch duration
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
    }
  };

  const updateFetchInterval = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      getMessages();
    }, connectionSpeedRef.current);
  };

  const sendMessage = async () => {
    if (state.disabled || state.loading || newMessage.message.trim() === "") return;

    try {
      setState((prevState) => ({
        ...prevState,
        loading: true,
      }));

      const { data: profileData, error: profileError } = await supabase.from("profiles").select("id").eq("username", params.username).single();
      if (profileError) throw profileError;

      const newMessageObj = {
        sender_id: senderInfo.id,
        recipient_id: profileData?.id,
        content: newMessage,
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

  const inputRef = useRef(null);

  useEffect(() => {
    getUsersInfo();

    const handleKeyDown = (e) => {
      if (document.activeElement !== inputRef.current) {
        inputRef.current.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (senderInfo.id && recipientInfo.id) {
      getMessages();
      updateFetchInterval();

      return () => clearInterval(intervalRef.current);
    }
  }, [senderInfo.id, recipientInfo.id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);
  // chatEndRef.current?.scrollIntoView({ behavior: "smooth" });

  return (
    <div className="sticky top-0 h-screen">
      <div className="grid h-full grid-rows-[auto_1fr_auto]">
        <div className="row-start-1 flex justify-between border-b border-white/10 px-5 py-[1.13rem] text-white">
          <div>
            <h1 className="text-base font-bold">{params.username}</h1>
            <p className="text-sm font-semibold opacity-75">{recipientInfo?.aboutme?.title || "..."}</p>
          </div>
          <div className="flex items-center gap-4">
            <button>
              <CallIcon size={25} />
            </button>

            <button>
              <UserIcon size={25} />
            </button>
          </div>
        </div>
        <div className={`row-start-2 overflow-y-auto px-5 pb-5 pr-2 ${styles.scroll}`}>
          <div className="flex h-full flex-col space-y-1">
            {Array.isArray(messages) &&
              messages.map((message, index) => {
                const prevMessage = messages[index - 1];
                const showAvatarAndTime =
                  !prevMessage ||
                  new Date(message.created_at) - new Date(prevMessage.created_at) > 300000 ||
                  message.sender_id !== prevMessage.sender_id;

                // const isSender = index >= 3 && index <= 6 ? false : true; // For checking both receiver and sender messages
                const isSender = message.sender_id === senderInfo.id;

                return (
                  <div key={index} className={`flex ${isSender ? "justify-start" : "justify-end"} w-full`}>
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
                            {/* <p className="font-semibold text-white">{isSender ? senderInfo.username : recipientInfo.username}</p> */}
                            {/* <TimeAgo className="text-xs font-medium text-white/75" date={message.created_at} /> */}
                          </div>
                        )}
                        <div
                          className={`rounded-3xl bg-blackLight px-3 py-2 ${isSender ? "ml-auto bg-primary" : "mr-auto"}`}
                          style={{ wordBreak: "break-word" }}
                        >
                          <p className="text-white">{message?.content?.message}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            <div ref={chatEndRef}></div>
          </div>
        </div>
        <div className="row-start-3 p-5">
          <div className="flex items-center rounded-full border border-transparent bg-blackLight py-1 pl-3 pr-2 focus-within:border-white/50">
            <div className="flex gap-2">
              <button>
                <BiPlus className="h-[24px] w-[24px] text-white opacity-50" />
              </button>
              <button>
                <EmojiIcon />
              </button>

              <div className="mx-1 w-[1px] rounded-lg bg-white/10"></div>
            </div>

            <input
              type="text"
              value={newMessage.message}
              onChange={(e) =>
                setNewMessage((prevMessages) => ({
                  ...prevMessages,
                  message: e.target.value,
                }))
              }
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              className="w-full rounded-r-full bg-blackLight px-3 py-2 text-white placeholder:text-white/50 focus:outline-none"
              placeholder="Message..."
              ref={inputRef}
            />

            <button className={`group rounded-full duration-200 ${newMessage.message ? "-rotate-45 bg-white hover:!bg-primary" : "bg-[#15151580]"}`}>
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
          </div>
        </div>
      </div>
    </div>
  );
}
