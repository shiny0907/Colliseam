'use client';
import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import TimeAgo from 'react-timeago';
import Image from 'next/image';

export default function Messages({ params }) {
    const supabase = createClient();
    const [senderInfo, setSenderInfo] = useState({});
    const [recipientInfo, setRecipientInfo] = useState({});
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState({
        message: '',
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
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;

            const { data: senderData, error: senderError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();
            if (senderError) throw senderError;

            const { data: recipientData, error: recipientError } = await supabase
                .from('profiles')
                .select('*')
                .eq('username', params.username)
                .single();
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
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;

            const { data: senderMessagesData, error: senderMessagesError } = await supabase
                .from('messages')
                .select('*')
                .eq('sender_id', user.id)
                .eq('recipient_id', recipientInfo.id)
                .order('created_at', { ascending: true });
            if (senderMessagesError) throw senderMessagesError;

            const { data: recipientMessagesData, error: recipientMessagesError } = await supabase
                .from('messages')
                .select('*')
                .eq('sender_id', recipientInfo.id)
                .eq('recipient_id', user.id)
                .order('created_at', { ascending: true });
            if (recipientMessagesError) throw recipientMessagesError;

            const allMessages = [...(senderMessagesData || []), ...(recipientMessagesData || [])]
                .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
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
        if (state.disabled || state.loading || newMessage.message.trim() === '') return;

        try {
            setState(prevState => ({
                ...prevState,
                loading: true,
            }));

            const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('id')
                .eq('username', params.username)
                .single();
            if (profileError) throw profileError;

            const newMessageObj = {
                sender_id: senderInfo.id,
                recipient_id: profileData?.id,
                content: newMessage,
                created_at: new Date().toISOString(),
            };

            setMessages(prevMessages => [...prevMessages, newMessageObj].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));

            const { data: messageInfo, error } = await supabase
                .from('messages')
                .insert([newMessageObj])
                .select();

            if (error) throw error;

            setNewMessage({
                message: '',
                images: [],
                videos: [],
            });
        } catch (error) {
            console.error(error);
        } finally {
            setState(prevState => ({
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
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="h-screen sticky top-0">
            <div className="grid grid-rows-[auto_1fr_auto] h-full">
                <div className="row-start-1 text-white py-4 px-5 border-b border-white/10">
                    <h1 className="text-base font-bold">{params.username}</h1>
                    <p className="text-sm font-semibold opacity-75">
                        {recipientInfo?.aboutme?.title || '...'}
                    </p>
                </div>
                <div className="row-start-2 px-5 pr-2 pb-5 overflow-y-auto">
                    <div className="flex flex-col space-y-1 h-full">
                        {Array.isArray(messages) && messages.map((message, index) => {
                            const prevMessage = messages[index - 1];
                            const showAvatarAndTime = !prevMessage || 
                                new Date(message.created_at) - new Date(prevMessage.created_at) > 300000 || 
                                message.sender_id !== prevMessage.sender_id;

                            const isSender = message.sender_id === senderInfo.id;

                            return (
                                <div key={index} className={`flex ${isSender ? 'justify-start' : 'justify-end'} w-full`}>
                                    <div className={`flex items-start items-end space-x-2 ${isSender ? 'mr-auto' : 'mr-auto'} max-w-full`}>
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
                                        <div className={`flex flex-col ${isSender ? 'ml-12' : 'ml-12'} max-w-full`}>
                                            {showAvatarAndTime && (
                                                <div className="flex space-x-2 mt-3 items-center">
                                                    <p className="text-white font-semibold">
                                                        {isSender ? senderInfo.username : recipientInfo.username}
                                                    </p>
                                                    {/* <p className="text-white text-xs">
                                                        {message.created_at.split('T')[1].split('.')[0]}
                                                    </p> */}
                                                    <TimeAgo className="text-xs font-medium text-white/75" date={message.created_at} />
                                                </div>
                                            )}
                                            <div className={`bg-blackLight rounded-3xl py-2 px-3 ${isSender ? 'bg-primary mr-auto' : 'mr-auto'}`}>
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
                <div className="row-start-3 p-5 flex items-center">
                    <input 
                        type="text"
                        value={newMessage.message}
                        onChange={(e) => setNewMessage(prevMessages => ({
                            ...prevMessages,
                            message: e.target.value
                        }))}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        className="w-full py-2 text-white bg-blackLight rounded-full px-3 border border-transparent focus:outline-none focus:border focus:border-white/50" 
                        placeholder="Type a message..." 
                    />
                </div>
            </div>
        </div>
    );
}
