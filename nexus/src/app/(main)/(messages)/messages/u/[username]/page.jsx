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
import MessageTimestamp from "../../../../project/[projectname]/[tabname]/components/MessageTimestamp";
import MessagesSkeleton from "../../components/MessagesSkeleton";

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
    const [showPicker, setShowPicker] = useState(false);
    const [showScrollButton, setShowScrollButton] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadCount, setLoadCount] = useState(0);

    const changeLoadCount = () => {
        if (loadCount === 1) return;
        setLoading(false);
        setLoadCount((prevCount) => prevCount + 1);
    };

    const scrollToBottom = (behavior = "instant") => {
        chatEndRef.current?.scrollIntoView({ behavior });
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

            const { data: recipientData, error: recipientError } = await supabase
                .from("profiles")
                .select("*")
                .eq("username", params.username)
                .single();
            if (recipientError) throw recipientError;

            setSenderInfo(senderData);
            setRecipientInfo(recipientData);
            changeLoadCount();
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

            // Fetch sender and recipient messages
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

            // Grouping logic
            const groupedMessages = [];
            let currentGroup = [];

            allMessages.forEach((message, index) => {
                const prevMessage = allMessages[index - 1];

                // Conditions for a new group:
                // 1. If there is no previous message, start a new group.
                // 2. If the sender changes.
                // 3. If the time gap between the current and previous message is greater than 300,000ms.
                if (
                    !prevMessage ||
                    message.sender_id !== prevMessage.sender_id ||
                    new Date(message.created_at) - new Date(prevMessage.created_at) > 300000
                ) {
                    if (currentGroup.length > 0) {
                        groupedMessages.push(currentGroup);
                    }
                    currentGroup = [message]; // Start a new group
                } else {
                    currentGroup.push(message); // Add message to the current group
                }

                // If this is the last message, push the remaining group
                if (index === allMessages.length - 1 && currentGroup.length > 0) {
                    groupedMessages.push(currentGroup);
                }
            });

            setMessages(groupedMessages);

            const end = Date.now();
            const fetchDuration = end - start;

            connectionSpeedRef.current = Math.min(Math.max(fetchDuration * 2, 1000), 10000);
            updateFetchInterval(); // Update the interval with the new duration
        } catch (error) {
            console.error(error);
        } finally {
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
        inputRef.current.style.height = "25px";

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
            scrollToBottom();
        }
    };

    useEffect(() => {
        getUsersInfo();

        // Focus input field on keydown
        const handleKeyDown = () => {
            if (document.activeElement !== inputRef.current) {
                inputRef.current.focus();
            }
        };

        const handleScrollBackDownBtn = () => {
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
            chatContainerRef.current.addEventListener("scroll", handleScrollBackDownBtn);
        }

        document.addEventListener("keydown", handleKeyDown);

        // Cleanup event listeners on unmount
        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            if (chatContainerRef.current) {
                chatContainerRef.current.removeEventListener("scroll", handleScrollBackDownBtn);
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

    if (loading) return <MessagesSkeleton />;

    return (
        <div className="sticky top-0 grid h-screen grid-rows-[auto_1fr_auto]">
            <div
                onClick={() => scrollToBottom("smooth")}
                className={`${!showScrollButton ? "pointer-events-none opacity-0" : "opacity-100"} fixed bottom-20 right-5 z-50 cursor-pointer rounded-full border border-white/20 bg-blackLight p-2 text-2xl text-white duration-150`}
            >
                <BiChevronDown />
            </div>

            {/* Navbar */}
            <MessagesNav params={params} recipientInfo={recipientInfo} />

            {/* Chat Section */}
            <section
                ref={chatContainerRef}
                className={`row-start-2 mt-5 flex flex-shrink flex-col gap-2 overflow-y-auto px-5 pb-5 pr-[14px] ${styles.scroll}`}
            >
                {Array.isArray(messages) &&
                    messages.map((messageGroup, groupIndex) => {
                        // Check if messageGroup has elements
                        if (messageGroup.length > 0) {
                            const isSender = messageGroup[0]?.sender_id === senderInfo.id;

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
                                            <p>{isSender ? senderInfo.username : recipientInfo.username}</p>
                                            <div className="hidden group-hover:block">
                                                {/* Check if messageGroup has elements before accessing created_at */}
                                                {messageGroup[0] && <MessageTimestamp date={messageGroup[0].created_at} />}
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
                                                                {message.content && <MessageWithReadMore text={message.content.message} />}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </article>
                            );
                        }
                        return null; // or some fallback UI
                    })}
                <div className="-mt-2" ref={chatEndRef}></div>
            </section>

            {/* Input Section */}
            <section style={{ borderRadius: "25px" }} className="mx-5 mb-5 flex items-start border border-black bg-blackLight px-2 py-[6px]">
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
                            if (newMessage.message.trim()) {
                                e.preventDefault();
                                sendMessage();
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
    );
}
