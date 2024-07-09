'use client'
import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import {Avatar, AvatarGroup} from "@nextui-org/react";
import Image from 'next/image';

export default function ProjectMembers({ memberUsernames, numMembers }) {
    const supabase = createClient();
    const [avatarUrls, setAvatarUrls] = useState([]);

    useEffect(() => {
        async function fetchAvatarUrls() {
            const urls = [];
            for (const username of memberUsernames) {
                try {
                    const { data, error } = await supabase
                        .from('profiles')
                        .select('avatar_url')
                        .eq('username', username)
                        .single();

                    if (error) throw error;

                    if (data?.avatar_url) {
                        urls.push(data.avatar_url);
                    }
                } catch (error) {
                    console.error(error);
                }
            }
            setAvatarUrls(urls);
        }

        fetchAvatarUrls();
    }, [memberUsernames, supabase]);

    return (
        <div className='flex space-x-2 max-w-[2rem]'>
            <AvatarGroup 
                max={3}
                renderCount={(count) => (
                <div className='rounded-full bg-blackLight flex items-center justify-center p-[0.4rem]'>
                    <p className=" text-foreground font-medium ms-2 text-sm">+{count}</p>
                </div>
                )}
            >
                {avatarUrls.map((url, index) => (
                    <Avatar size='sm' key={index} src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`} />
                ))}
            </AvatarGroup>
        </div>
    );
}
