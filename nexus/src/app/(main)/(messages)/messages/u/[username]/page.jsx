'use client';
import { createClient } from '@/utils/supabase/client';
import { useState, useEffect, useRef } from 'react';
import TimeAgo from "react-timeago";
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
    const channel = useRef(null);

    // Fetch user and recipient information
    const getUsersInfo = async () => {
        try {
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) {
                console.error(userError);
                throw userError;
            }

            const { data: senderData, error: senderError } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', user.id)
                .single();

            if (senderError) {
                console.error(senderError);
                throw senderError;
            }

            const { data: recipientData, error: recipientError } = await supabase
                .from('profiles')
                .select('*')
                .eq('username', params.username)
                .single();

            if (recipientError) {
                console.error(recipientError);
                throw recipientError;
            }

            setSenderInfo(senderData);
            setRecipientInfo(recipientData);
            
        } catch (error) {
            console.error(error);
            throw error;
        }
    };

    // Fetch messages between sender and recipient
    const getMessages = async () => {
        try {
            const { data: { user }, error: userError } = await supabase.auth.getUser();
            if (userError) {
                console.error(userError);
                throw userError;
            }

            const { data: profileData, error: profileError } = await supabase
                .from('profiles')
                .select('id')
                .eq('username', params.username)
                .single();
            if (profileError) {
                console.error(profileError);
                throw profileError;
            }

            const { data: messagesData, error: messagesError } = await supabase
                .from('messages')
                .select('*')
                .or(`sender_id.eq.${user.id},recipient_id.eq.${profileData?.id}`);
            
            if (messagesError) {
                console.error(messagesError);
                throw messagesError;
            }

            setMessages(messagesData || []);
        } catch (error) {
            console.error(error);
            throw error;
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
            if (profileError) {
                console.error(profileError);
                throw profileError;
            }

            const { data: messageInfo, error } = await supabase
                .from('messages')
                .insert([{
                    sender_id: senderInfo.id,
                    recipient_id: profileData?.id,
                    content: newMessage
                }])
                .select();

            if (error) {
                console.error(error);
                throw error;
            }

            if (messageInfo) {
                setMessages(prevMessages => [...prevMessages, messageInfo[0]]);
            }

            setNewMessage({
                message: '',
                images: [],
                videos: [],
            });

        } catch (error) {
            console.error(error);
            throw error;
        } finally {
            setState(prevState => ({
                ...prevState,
                loading: false,
            }));
        }
    };

    useEffect(() => {
        getUsersInfo();
        getMessages();

        // Initialize Realtime channel
        channel.current = supabase
            .channel('realtime:messages')
            .on('INSERT', { schema: 'public', table: 'messages' }, payload => {
                // Update messages when a new message is inserted
                setMessages(prevMessages => [...prevMessages, payload.new]);
            })
            .subscribe();

        // Cleanup subscription on unmount --> for memory leaks
        return () => {
            channel.current?.unsubscribe();
            channel.current = null;
        };
    }, []);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);
    // console.log('Recipient Info:', recipientInfo);
    // console.log('Sender Info:', senderInfo);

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
                                <div key={index} className={`flex ${isSender ? 'justify-end' : 'justify-start'} w-full`}>
                                    <div className={`flex items-start space-x-2 ${isSender ? 'ml-auto' : ''} max-w-full`}>
                                        {showAvatarAndTime && (
                                            <Image
                                                width={40}
                                                height={40}
                                                src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${isSender ? senderInfo?.avatar_url : recipientInfo?.avatar_url}`}
                                                alt={isSender ? senderInfo.username : recipientInfo.username}
                                                className="rounded-full"
                                            />
                                        )}
                                        <div className={`flex flex-col ${isSender ? 'ml-4' : ''} max-w-full`}>
                                            {showAvatarAndTime && (
                                                <div className="flex space-x-2 items-center">
                                                    <p className="text-white font-semibold">{isSender ? senderInfo.username : recipientInfo.username}</p>
                                                    <p className="text-white text-xs">{message.created_at.split('T')[1].split('.')[0]}</p>
                                                    <TimeAgo className="text-xs text-gray2" date={message.created_at} />
                                                </div>
                                            )}
                                            <div className="bg-blackLighter rounded-3xl py-2 px-3">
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