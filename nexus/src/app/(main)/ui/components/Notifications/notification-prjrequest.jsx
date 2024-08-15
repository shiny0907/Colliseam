'use client'
import { createClient } from '@/utils/supabase/client';

import { useState, useEffect } from 'react';
import Image from 'next/image'
import Link from 'next/link'

export default function NotificationProjectRequest({requestor, receiver, projectid }) {

    const [notificationInfo, setNotificationInfo] = useState([])


    const getNotificationData = async () => {
        const supabase = createClient()
        const { data: notificationData, error: notificationError } = await supabase
            .from('notifications')
            .select('*')
            .eq('receiver_id', receiver)

        if (notificationError) {
            console.error(error)
            return
        }

        setNotificationInfo(notificationData)
    }

    useEffect( () => {
        getNotificationData()
    })

    return (
        <div className="flex flex-col hover:bg-white/20">
            <div className="flex items-center space-x-2">
                <Link href={notificationInfo[0].link}>
                    <Image width={40} height={40} 
                        src={notificationInfo[0].image}
                        alt="avatar" className="w-8 h-8 rounded-full"
                    />
                    <p className="text-sm font-semibold">
                        {notificationInfo[0].name}
                    </p>
                    <p className='text-sm'>
                        {/* Minutes ago */}
                    </p>
                </Link>
            </div>
        </div>
    )
}