'use client'
import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';

import NotificationFollow from './/notification-follow';

import { HiXMark } from "react-icons/hi2";


export default function Notifications({isOpen, setIsOpen}) {
  const supabase = createClient();

  const [replyNotification, setReplyNotification] = useState([]);
  const [likeNotification, setLikeNotification] = useState([]);
  const [followNotification, setFollowNotification] = useState([]);
  const [mentionNotification, setMentionNotification] = useState([]);
  const [projectRequestNotification, setProjectRequestNotification] = useState([]);

  const fetchNotifications = async () => {
    // Follow Notifications
    const {data: notificationsData, error: notificationsError} = await supabase
      .from('notifications')
      .select('*')
      .eq('receiver_id', supabase.auth.user().id);
    
    if (notificationsError) {
      console.log('Error fetching notifications:', notificationsError);
    }

    notificationsData.forEach(notification=> {
      if(notification.follow === true) {
        setFollowNotification(prevState => [...prevState, notification]);
      } else if(notification.like === true) {
        setLikeNotification(prevState => [...prevState, notification]);
      } else if(notification.reply === true) {
        setReplyNotification(prevState => [...prevState, notification]);
      } else if(notification.mention === true) {
        setMentionNotification(prevState => [...prevState, notification]);
      } else if(notification.prj_join_request === true) {
        setProjectRequestNotification(prevState => [...prevState, notification]);
      }
    })

    // Like Notifications

    // Reply Notifications

    // Mention Notifications

    // Project Request Notifications
  }


  return (
    <div className={`${ isOpen === true ? `-translate-x-full` : `translate-x-42` } -z-[1000] flex flex-col flex-shrink-0 
      transition-all ease-in-out duration-200 
      fixed top-0 ml-[25.3rem] w-[18rem] h-screen text-white bg-black p-5
    `}>
      <div className="w-full flex space-x-2">
        <h1 className="text-xl font-bold">Notifications</h1>
        <button className='ml-auto' onClick={() => setIsOpen(!isOpen)}>
          <HiXMark className="text-xl text-white hover:text-gray2" />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        {followNotification.map((notification, index) => (
          <NotificationFollow key={index} follower={notification.creator_id} />
        ))}

      </div>
    </div>
  );
}