"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import TimeAgo from "react-timeago";
import Image from "next/image";

import styles from "@/app/ui/styles.module.css";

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

  useEffect(() => {
    getUsersInfo();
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
        <div className="row-start-1 border-b border-white/10 px-5 py-[1.13rem] text-white">
          <h1 className="text-base font-bold">{params.username}</h1>
          <p className="text-sm font-semibold opacity-75">{recipientInfo?.aboutme?.title || "..."}</p>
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

                const isSender = message.sender_id === senderInfo.id;

                return (
                  <div key={index} className={`flex ${isSender ? "justify-start" : "justify-end"} w-full`}>
                    <div className={`flex items-end gap-2 ${isSender ? "ml-auto flex-row-reverse" : "mr-auto"} max-w-full`}>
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
                        <div className={`rounded-3xl bg-blackLight px-3 py-2 ${isSender ? "ml-auto bg-primary" : "mr-auto"}`}>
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
        <div className="row-start-3 flex items-center p-5">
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
            className="w-full rounded-full border border-transparent bg-blackLight px-3 py-2 text-white focus:border focus:border-white/50 focus:outline-none"
            placeholder="Type a message..."
          />
        </div>
      </div>
    </div>
  );
}
