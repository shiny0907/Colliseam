'use client';
import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/utils/supabase/client';
import TimeAgo from 'react-timeago';
import Image from 'next/image';

export default function Messages({ params }) {
    const supabase = createClient();
    const [senderInfo, setSenderInfo] = useState({});
    const [recipientInfo, setRecipientInfo] = useState({});
    const [senderMessages, setSenderMessages] = useState([]);
    const [recipientMessages, setRecipientMessages] = useState([]);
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
    const channel = useRef(null);

    // Fetch user and recipient information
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

    // Fetch messages sent by the sender
    const getSenderMessages = async () => {
        try {
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;

            const { data: senderMessagesData, error: senderMessagesError } = await supabase
                .from('messages')
                .select('*')
                .eq('sender_id', user.id)
                .eq('recipient_id', recipientInfo.id)
                .order('created_at', { ascending: true });

            if (senderMessagesError) throw senderMessagesError;

            setSenderMessages(senderMessagesData || []);
            return senderMessagesData || [];
        } catch (error) {
            console.error(error);
        }
    };

    // Fetch messages sent by the recipient
    const getRecipientMessages = async () => {
        try {
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) throw userError;

            const { data: recipientMessagesData, error: recipientMessagesError } = await supabase
                .from('messages')
                .select('*')
                .eq('sender_id', recipientInfo.id)
                .eq('recipient_id', user.id)
                .order('created_at', { ascending: true });

            if (recipientMessagesError) throw recipientMessagesError;

            setRecipientMessages(recipientMessagesData || []);
            return recipientMessagesData || [];
        } catch (error) {
            console.error(error);
        }
    };

    // Combine and fetch all messages
    const getMessages = async () => {
        try {
            const senderMessagesData = await getSenderMessages();
            const recipientMessagesData = await getRecipientMessages();

            const allMessages = [...senderMessagesData, ...recipientMessagesData].sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
            setMessages(allMessages);
        } catch (error) {
            console.error(error);
        }
    };

    // Send a new message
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

            const { data: messageInfo, error } = await supabase
                .from('messages')
                .insert([{
                    sender_id: senderInfo.id,
                    recipient_id: profileData?.id,
                    content: newMessage
                }])
                .select();

            if (error) throw error;

            if (messageInfo) {
                setMessages(prevMessages => [...prevMessages, messageInfo[0]].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
            }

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

            // Initialize Realtime channel
            const channelName = `chat_${senderInfo.id}_${recipientInfo.id}`;
            channel.current = supabase
                .channel(channelName)
                .on('INSERT', { schema: 'public', table: 'messages' }, payload => {
                    setMessages(prevMessages => [...prevMessages, payload.new].sort((a, b) => new Date(a.created_at) - new Date(b.created_at)));
                })
                .subscribe();

            // Cleanup subscription on unmount
            return () => {
                channel.current?.unsubscribe();
                channel.current = null;
            };
        }
    }, [senderInfo.id, recipientInfo.id]);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="h-screen sticky top-0">
            <div className="grid grid-rows-[auto_1fr_auto] h-full">
                <div className="row-start-1 text-white py-4 px-5 border-b border-blackLighter">
                    <h1 className="text-base font-bold">{params.username}</h1>
                    <p className="text-sm font-semibold text-gray2">
                        {recipientInfo?.aboutme?.title || '...'}
                    </p>
                </div>
                <div className="row-start-2 p-5 overflow-y-auto">
                    <div className="flex flex-col space-y-2 h-full py-12">
                        {Array.isArray(messages) && messages.map((message, index) => {
                            const prevMessage = messages[index - 1];
                            const showAvatarAndTime = !prevMessage || 
                                new Date(message.created_at) - new Date(prevMessage.created_at) > 300000 || 
                                message.sender_id !== prevMessage.sender_id;

                            const isSender = message.sender_id === senderInfo.id;

                            return (
                                <div key={index} className={`flex ${isSender ? 'justify-start' : 'justify-end'} w-full`}>
                                    <div className={`flex items-start space-x-2 ${isSender ? '' : 'ml-auto'} max-w-full`}>
                                        {isSender && showAvatarAndTime && (
                                            <Image
                                                width={40}
                                                height={40}
                                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${senderInfo?.avatar_url}`}
                                                alt={senderInfo.username}
                                                className="rounded-full"
                                            />
                                        )}
                                        {!isSender && showAvatarAndTime && (
                                            <Image
                                                width={40}
                                                height={40}
                                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${recipientInfo?.avatar_url}`}
                                                alt={recipientInfo.username}
                                                className="rounded-full"
                                            />
                                        )}
                                        <div className={`flex flex-col ${isSender ? 'ml-4' : 'mr-4'} max-w-full`}>
                                            {showAvatarAndTime && (
                                                <div className="flex space-x-2 items-center">
                                                    <p className="text-white font-semibold">
                                                        {isSender ? senderInfo.username : recipientInfo.username}
                                                    </p>
                                                    <p className="text-white text-xs">
                                                        {message.created_at.split('T')[1].split('.')[0]}
                                                    </p>
                                                    <TimeAgo className="text-xs text-gray2" date={message.created_at} />
                                                </div>
                                            )}
                                            <div className={`bg-blackLighter rounded-3xl py-2 px-3 ${isSender ? '' : 'ml-auto'}`}>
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
                <div className="row-start-3 px-5 py-3 flex items-center">
                    <input 
                        type="text"
                        value={newMessage.message}
                        onChange={(e) => setNewMessage(prevMessages => ({
                            ...prevMessages,
                            message: e.target.value
                        }))}
                        onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                        className="w-full h-12 text-white bg-black border border-blackLighter rounded-3xl px-5 focus:outline-none" 
                        placeholder="Type a message..." 
                    />
                </div>
            </div>
        </div>
    );
}
