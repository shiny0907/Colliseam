"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from 'next/navigation';
import Image from "next/image";

import styles from "@/app/ui/styles.module.css";

// Icons
import { BiChevronDown, BiPlus } from "react-icons/bi";
import { EmojiIcon, ReplyIcon } from "../../../components/MessagesIcons";
import { HiDotsHorizontal } from "react-icons/hi";
import { MdOutlineGifBox } from "react-icons/md";

// Components
import MessagesNav from "../../../components/MessagesNav";
import MessageWithReadMore from "../../../components/MessageWithReadMore";
import EmojiPicker from "../../../components/EmojiPicker";

export default function ProjectMessaging() {
  const supabase = createClient();
  const pathname = usePathname();
  const projectName = pathname.split("/")[3];
  const [senderInfo, setSenderInfo] = useState({});
  const [recipientInfo, setRecipientInfo] = useState({});
  const [messages, setMessages] = useState([]);
  const [usersInRoom, setUsersInRoom] = useState([]); // State for users in the room
  let uInRoom =[]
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
      // Fetch logged-in user info
      const { data: {user}, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
  
      // Fetch all users in the room by project name
      const { data: roomUsers, error: roomUsersError } = await supabase
        .from("projects")
        .select("list_members")
        .eq("name", projectName);  // Assuming projectName is defined
  
      if (roomUsersError) throw roomUsersError;
  
      // Map each member's UUID to their individual profile
      const usersInfoPromises = roomUsers[0].list_members.map(async (memberUUID) => {
        const { data: memberProfile, error: memberProfileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", memberUUID);
  
        if (memberProfileError) throw memberProfileError;
        return memberProfile[0];  // Since the query returns an array
      });
  
      // Resolve all user profile promises
      const usersInfo = await Promise.all(usersInfoPromises);
  
      // Set the users in the room
      setUsersInRoom(usersInfo);
      uInRoom = usersInfo;
      // console.log('UsersInRoom',uInRoom);
  
      // Set the sender's info (the logged-in user)
      let sender = [];

      // console.log('Users in Room:', uInRoom);
      // console.log('Current User ID:', user.id);

      uInRoom.forEach(u => {
        if (u.id === user.id) {
          sender = user;
          // console.log(u);
        }
      });


      // const sender = usersInfo.find((userInfo) => userInfo.id === user.id) || {}; // Default to an empty object if not found
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', sender.id)
        .single();
      
      
        if (profileError) throw profileError;


      setSenderInfo(profileData);
      // console.log('SenderInfo',profileData);
    } catch (error) {
      console.error("Error fetching users info: ", error);
    }
  };
  
  

  const getMessages = async () => {
    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();
      if (userError) throw userError;
  
      // Fetch messages for a specific room
      const { data: roomMessagesData, error: roomMessagesError } = await supabase
        .from("project_messages")
        .select("*")
        .eq("room_id", '99e08c8d-1cd0-4253-9f9b-7540d2c12144')  // Replace with room_id parameter
        .order("created_at", { ascending: true });
      
      if (roomMessagesError) throw roomMessagesError;
  
      setMessages(roomMessagesData || []);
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

  const getOrCreateRoom = async () => {
    try {
      // Check if room already exists
      const { data: existingRoom, error: roomError } = await supabase
        .from("rooms")
        .select("id")
        .eq("name", projectName) // Assume params.roomName or some identifier is passed
        .single();
  
      if (roomError) {
        // If room doesn't exist, create it
        const { data: newRoom, error: createRoomError } = await supabase
          .from("rooms")
          .insert([{ name: projectName }])  // You can replace params.roomName with any room identifier
          .select();
  
        if (createRoomError) throw createRoomError;
        return newRoom[0].id;  // Return the newly created room_id
      } else {
        return existingRoom.id;  // Return the existing room_id
      }
    } catch (error) {
      console.error("Error fetching or creating room: ", error);
      throw error;
    }
  };
  

  const sendMessage = async () => {
    if (state.disabled || state.loading || newMessage.message.trim() === "") return;
  
    try {
      setState((prevState) => ({
        ...prevState,
        loading: true,
      }));
  
      // Fetch or create the room before sending the message
      const roomId = await getOrCreateRoom(); // Ensure you get the correct room
  
      const trimmedMessage = newMessage.message.trim(); // Ensure message is trimmed
  
      const newMessageObj = {
        sender_id: senderInfo.id,  // Your ID as the sender
        room_id: roomId,           // Room ID for the group chat
        content: {
          message: trimmedMessage,
          images: newMessage.images,
          videos: newMessage.videos,
        },
        created_at: new Date().toISOString(),
      };
  
      // Optimistically update UI with new message
      setMessages((prevMessages) => [...prevMessages, newMessageObj]);
  
      // Insert message into Supabase
      const { error } = await supabase.from("project_messages").insert([newMessageObj]);
  
      if (error) {
        console.error("Error inserting message: ", error);
        throw new Error("Message could not be sent. Please try again.");
      }
  
      // Reset the input after sending
      setNewMessage({
        message: "",
        images: [],
        videos: [],
      });

      // Optionally, fetch messages again after a short delay
      setTimeout(() => {
        getMessages(); // Fetch messages again to ensure the latest state
      }, 300); // Adjust the delay as necessary
    } catch (error) {
      console.error("Error sending message: ", error);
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
    console.log('useEffect triggered', { senderId: senderInfo.id, usersInRoomLength: usersInRoom.length });
    
    if (senderInfo.id && usersInRoom.length > 0) {
      getMessages();
      updateFetchInterval();
      console.log('Messages fetched and interval updated');
    }

    // Cleanup interval on component unmount or when dependencies change
    return () => clearInterval(intervalRef.current);
  }, [senderInfo.id, usersInRoom]); // Ensure these dependencies are correct
  

  const adjustHeight = (textarea) => {
    textarea.style.height = "auto";
    textarea.style.height = textarea.scrollHeight + "px";
  };

  return (
    <div className="sticky grid h-full grid-rows-[auto_1fr_auto]">
      <div
        className={`${!showScrollButton ? "pointer-events-none opacity-0" : "opacity-100"} fixed bottom-24 right-5 z-50 rounded-full border border-white/20 bg-blackLight p-2 text-2xl text-white duration-150`}
      >
        <BiChevronDown />
      </div>

      {/* Navbar */}
      {/* <MessagesNav params={params} recipientInfo={recipientInfo} /> */}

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
