'use client'
import { createClient } from '@/utils/supabase/client';

import { useState, useEffect } from 'react';
import Image from 'next/image'
import Link from 'next/link'

export default async function NotificationReply({post_id, post_reply, creator_id}) {
    // (post.title).substring(0,1).toUpperCase() + (post.title).substring(1);

    const [notificationInfo, setNotificationInfo] = useState({
        username: '',
        avatarurl: '',
        postID: post_id,
        postName: '',
        postReply: post_reply,
        creatorID: creator_id
    })
    return (
        <div className="flex flex-col hover:bg-white/20">
            <div className="grid grid-cols-3 items-center space-x-2">
                <div className='col-span-1'>
                    <Image width={40} height={40} 
                        src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarurl}`}
                        alt="avatar" className="w-8 h-8 rounded-full"
                    />
                </div>
                <div className='col-span-2 flex flex-col'>
                    <p className="text-sm font-semibold">
                        <span className='font-bold'>{username}</span> replied to your post <span className='font-bold'>{postName}</span>
                    </p>
                    <p className='text-sm'>
                        {/* Minutes ago */}
                    </p>
                </div>
            </div>
        </div>
    )
}