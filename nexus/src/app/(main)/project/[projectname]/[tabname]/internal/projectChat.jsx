"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";

import ConvertUserInfo from "../components/convertUserInfo";

export default function ProjectMessaging() {
  const supabase = createClient();

  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [user, setUser] = useState(null); // Changed to use state for user

  // let user = [];
  const messagesRef = useRef(null); // Added to reference the messages container for scrolling

  const getUser = async () => {
    const {
      data: { user: userr },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) throw userError;
    setUser(userr); // Set user state
  };

  useEffect(() => {
    async function getUserData() {
      await getUser();
    }
    getUserData();
  }, []);

  useEffect(() => {
    fetchMessages();
    const channel = supabase
      .channel("public:groupchattest")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "groupchattest" }, (payload) => {
        setMessages((current) => [...current, payload.new]);
        // Scroll to the bottom of the messages container after a new message is received
        if (messagesRef.current) {
          messagesRef.current.scrollTop += 1000; // Assuming a height of 1000px for the container
        }
      })
      .subscribe();

    const intervalId = setInterval(fetchMessages, 1000);
    return () => {
      supabase.removeChannel(channel);
      clearInterval(intervalId);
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

  async function handleSubmit(e) {
    e.preventDefault();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!newMessage.trim() || !user) return;
    // console.log("UserID");
    const { data, error } = await supabase.from("groupchattest").insert({ content: newMessage, user_id: user.id });

    if (error) console.error("Error inserting message:", error);
    else {
      setNewMessage("");
      // Scroll to the bottom of the messages container after sending a message
      if (messagesRef.current) {
        messagesRef.current.scrollTop = messagesRef.current.scrollHeight; // Scroll to the bottom
      }
    }
  }

  return (
    <div className="mx-auto h-full w-full p-4">
      <h1 className="mb-4 text-3xl font-bold text-white"></h1>
      <div className="mb-4 h-[30rem] w-full overflow-y-auto rounded bg-transparent p-4" ref={messagesRef}>
        {messages.map((message, index) => {
          const userID = user?.id; // Use optional chaining
          const messageUserID = message.user_id;
          const isSender = userID === messageUserID;

          // Check if the last message sent by the user was within 5 minutes
          const showProfilePicture = index === 0 || (isSender && (new Date(message.created_at) - new Date(messages[index - 1]?.created_at)) > 5 * 60 * 1000);

          return (
            <div key={message.id} className={`mb-2 flex text-white ${isSender ? "" : ""} w-full`}>
              <div className={`flex items-center ${isSender ? "ml-auto" : ""} flex-grow-0 px-2`}>
                {showProfilePicture && ( // Conditionally render the profile picture
                  <span className="font-bold text-white">
                    <ConvertUserInfo user_id={message.user_id} />
                  </span>
                )}
                <p className="">: {message.content}</p>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={handleSubmit} className="flex">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="flex-grow rounded-l border px-4 py-2"
          placeholder="Type a message..."
        />
        <button type="submit" className="rounded-r bg-blue-500 px-4 py-2 text-white">
          Send
        </button>
      </form>
    </div>
  );
}
