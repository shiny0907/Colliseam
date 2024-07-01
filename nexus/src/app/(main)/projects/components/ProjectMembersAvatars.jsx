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
        <>
            {avatarUrls.length > 4 && (
                <>
                    {/* <div className='flex space-x-2'> */}
                        <div className='flex space-x-2 max-w-[2rem]'>
                            {/* {avatarUrls.map((url, index) => ( */}
                                <AvatarGroup 
                                    max={3}
                                    renderCount={(count) => (
                                    <div className='rounded-full bg-blackLight flex items-center justify-center p-2'>
                                        <p className="text-small text-foreground font-medium ms-2 ">+{count}</p>
                                    </div>
                                    )}
                                >
                                    <Avatar src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrls[0]}`} />
                                    <Avatar src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrls[1]}`} />
                                    <Avatar src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrls[2]}`} />
                                    <Avatar src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrls[3]}`} />
                                </AvatarGroup>
                            {/* ))} */}
                        </div>
                    {/* </div> */}
                </>
            )}
            {avatarUrls.length === 2 && (
                <>
                    {/* <div className='flex space-x-2'> */}
                        <div className='flex space-x-2 max-w-[2rem] items-center'>
                            {avatarUrls.slice(0, 2).map((url, index) => (
                                <Image key={index} width={10} height={10} alt='Members in Project' src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${url}`}
                                    layout="responsive" 
                                    objectFit="contain"
                                    className='rounded-full' />
                            ))}
                            <div className='flex items-center'>
                                <p className='text-sm ml-4'>{numMembers}</p>
                            </div>
                        </div>
                    {/* </div> */}
                </>
            )}
            {avatarUrls.length === 1 && (
                <>
                    <Image width={10} height={10} alt='Members in Project' src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarUrls[0]}`}
                        className='rounded-full' />
                </>
            )}
        </>
    );
}
