'use client'
import { createClient } from '@/utils/supabase/client';

import { useState, useEffect } from 'react';
import Image from 'next/image'
import Link from 'next/link'

export default function NotificationProjectRequest({ name, image, link }) {

    // const [notificationInfo, setNotificationInfo] = useState([])

    // const getNotificationData = async () => {
    //     const supabase = createClient()
    //     const { data: {user}, error: userError } = await supabase.auth.getUser()
    //     const { data: notificationData, error: notificationError } = await supabase
    //         .from('notifications')
    //         .select('*')
    //         .eq('receiver_id', user?.id)
    //         .single()

    //     if (notificationError) {
    //         console.error(error)
    //         return
    //     }

    //     setNotificationInfo(notificationData[0])
    //     // console.log('Notification Data:', notificationInfo)
    //     console.log('Notification Link:', notificationInfo[0])
    // }

    // useEffect( () => {
    //     getNotificationData()
    // },[])

    return (
        <div className="flex flex-col hover:bg-white/20">
            <div className="flex items-center space-x-2">
                <Link href={""}>
                    {/* <Image width={40} height={40} 
                        src={`${notificationInfo[0].image}`}
                        alt="avatar" className="w-8 h-8 rounded-full"
                    /> */}
                    <p className="text-sm font-semibold">
                        {name}
                    </p>
                    <p className='text-sm'>
                        {/* Minutes ago */}
                    </p>
                </Link>
            </div>
        </div>
    )
}