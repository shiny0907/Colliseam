'use client'
import { createClient } from '@/utils/supabase/client';

import { useState, useEffect } from 'react';
import Image from 'next/image'
import Link from 'next/link'

export default function NotificationProjectRequest({requestor, projectid }) {

    const [notificationInfo, setNotificationInfo] = useState({
        username: '',
        avatarurl: '',
        postName: '',
        projectID: projectid
    })


    const getInfo = async () => {

    }

    return (
        <div className="flex flex-col hover:bg-white/20">
            <div className="flex items-center space-x-2">
                <Image width={40} height={40} 
                    src={`https://yerinlyysexrpzplasnt.supabase.co/storage/v1/object/public/avatars/${avatarurl}`}
                    alt="avatar" className="w-8 h-8 rounded-full"
                />
                <p className="text-sm font-semibold">
                    <span className='font-bold'>{username}</span> upvoted your post <span className='font-bold'>{postName}</span>
                </p>
                <p className='text-sm'>
                    {/* Minutes ago */}
                </p>
            </div>
        </div>
    )
}