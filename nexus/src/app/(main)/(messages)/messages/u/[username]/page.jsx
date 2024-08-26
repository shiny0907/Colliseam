'use client'
import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';

export default function Messages({ params }) {
    const supabase = createClient();
    const [senderInfo, setSenderInfo] = useState([]);
    const [recipientInfo, setRecipientInfo] = useState([]);
    const [messages, setMessages] = useState([]);
    const [message, setMessage] = useState('');

    let recipient = []

    const getUsersInfo = async () => {
        try{
            
            const { data: {user}, error: userError } = await supabase.auth.getUser();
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
                // .single();

            if(recipientError) {
                console.error(recipientError);
                throw recipientError;
            }

            setSenderInfo(senderData);
            setRecipientInfo(recipientData);
            // recipient = recipientData;
            console.log('Recipient info: ' + recipientInfo);
        } catch (error) {
            console.error(error);
            throw error
        }
    }

    const loadMessages = async () => {

    }

    const sendMessage = async () => {

    }

    useEffect(() => {
        getUsersInfo();
    }, [])

    return (
        <div className="h-full">
            <div className="grid grid-rows-9">
                <div className=" row-start-1 row-end-1 row-span-1 text-white py-[0.87rem] px-5 border-b border-blackLighter space-y-2">
                    <h1 className='text-base font-bold'>{params.username}</h1>
                    <p className='text-sm font-semibold text-gray2'></p>
                </div>
                <div className=' row-start-2 row-end-7 row-span-5'>
                    {/* chat section */}
                </div>
                <div className=' row-start-8 row-end-8 row-span-1'>
                    {/* message section */}
                </div>
            </div>
        </div>
    );
}