"use client";

import { useState, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { usePathname } from 'next/navigation';
import Image from "next/image";

import styles from "@/app/ui/styles.module.css";

// Icons
// import { BiChevronDown, BiPlus } from "react-icons/bi";
// import { EmojiIcon, ReplyIcon } from "@/app/(main)/components/MessagesIcons";
// import { HiDotsHorizontal } from "react-icons/hi";
// import { MdOutlineGifBox } from "react-icons/md";

// Components
// import MessagesNav from "@/app/(main)/components/MessagesNav";
// import MessageWithReadMore from "@/app/(main)/components/MessageWithReadMore";
// import EmojiPicker from "@/app/(main)/components/EmojiPicker";
import ConvertUserInfo from "@/app/(main)/project/[projectname]/[tabname]/components/convertUserInfo";

export default function ProjectMessaging() {
  const supabase = createClient();
  const pathname = usePathname();
  const projectName = pathname.split("/")[3];
  
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [user, setUser] = useState(null); // Changed to use state for user
  
  // let user = [];
  const messagesRef = useRef(null); // Added to reference the messages container for scrolling

  const getUser = async () => {
    const { data: { user: userr }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    setUser(userr); // Set user state
  }

  useEffect( () => {
    async function getUserData() {
      await getUser();
    }
    getUserData();
  }, []);

  useEffect(() => {
    fetchMessages();
    
    // console.log('User ID:', user?.id); // Use optional chaining to avoid errors

    const channel = supabase
      .channel('public:groupchattest')
      .on('postgres_changes', 
          { event: 'INSERT', schema: 'public', table: 'groupchattest' }, 
          payload => {
            setMessages(current => [...current, payload.new]);
            // Scroll to the bottom of the messages container after a new message is received
            if (messagesRef.current) {
              messagesRef.current.scrollTop += 1000; // Assuming a height of 1000px for the container
            }
          })
      .subscribe();

    

    // Set up interval to fetch messages every 1 second
    const intervalId = setInterval(fetchMessages, 1000);

    return () => {
      supabase.removeChannel(channel);
      
      // Clear the interval when the component unmounts
      clearInterval(intervalId);
    };
  }, []);

  async function fetchMessages() {
    const { data, error } = await supabase
      .from('groupchattest')
      .select('*')
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
    } else {
      // Update messages only if there are new ones
      setMessages(currentMessages => {
        if (data.length !== currentMessages.length) {
          return data;
        }
        return currentMessages;
      });
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError) throw userError;
    if (!newMessage.trim() || !user) return;
    console.log('UserID')
    const { data, error } = await supabase
      .from('groupchattest')
      .insert({ content: newMessage, user_id: user.id });

    if (error) console.error('Error inserting message:', error);
    else {
      setNewMessage('');
      // Scroll to the bottom of the messages container after sending a message
      if (messagesRef.current) {
        messagesRef.current.scrollTop = messagesRef.current.scrollHeight; // Scroll to the bottom
      }
    }
  }


  return (
    <div className="h-full w-full mx-auto p-4 ">
      <h1 className="text-3xl font-bold mb-4 text-white"></h1>
          <div className="w-full bg-transparent p-4 h-[30rem] overflow-y-auto mb-4 rounded" ref={messagesRef}>
            {messages.map((message) => {
              const userID = user?.id; // Use optional chaining
              const messageUserID = message.user_id;
              const isSender = userID === messageUserID;
              console.log('UserID:', userID);
              console.log('MessageUserID:', messageUserID);
              return (
                <div key={message.id} className={`mb-2 flex text-white ${isSender ? '' : ''} w-full`}>
                  <div className={`flex items-center ${isSender ? 'ml-auto' : ''} flex-grow-0 px-2`}> {/* Added padding */}
                    <span className="font-bold text-white">
                      <ConvertUserInfo user_id={message.user_id}/>
                    </span>
                    <p className="">: {' '}{message.content}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <form onSubmit={handleSubmit} className="flex">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-grow border rounded-l px-4 py-2"
              placeholder="Type a message..."
            />
            <button
              type="submit"
              className="bg-blue-500 text-white px-4 py-2 rounded-r"
            >
              Send
            </button>
          </form>      
    </div>
  );  
}
