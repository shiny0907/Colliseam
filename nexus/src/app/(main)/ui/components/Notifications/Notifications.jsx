'use client'
// import { Notification } from './types'
import { createClient } from '@/utils/supabase/client';
import { useState, useEffect } from 'react';

import NotificationFollow from './notification-follow';
import NotificationUpvote from './notification-upvote'
import NotificationReply from './notification-reply'
import NotificationProjectRequest from './notification-prjrequest'

import { HiXMark } from "react-icons/hi2";


export default function Notifications({}) {
  const supabase = createClient();

  // interface Notification {
  //   name: string;
  //   link: string;
  //   image: string;
  //   ad: boolean;
  //   receiver_id: string;
  //   follow: boolean;
  //   reply: boolean;
  //   like: boolean;
  //   prj_join_request: boolean;
  //   read: boolean;
  //   creator_id: string;
  //   post_reply: string;
  //   post_id: string;
  //   project_id: string;
  // }
  
  // const [replyNotification, setReplyNotification] = useState<Notification[]>([]);
  // const [likeNotification, setLikeNotification] = useState<any[]>([]);
  // const [followNotification, setFollowNotification] = useState<Notification[]>([]);
  // const [mentionNotification, setMentionNotification] = useState<Notification[]>([]);
  // const [projectRequestNotification, setProjectRequestNotification] = useState<Notification[]>([]);

  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    // Follow Notifications
    const { data: {user}, error: userError } = await supabase.auth.getUser();
    if (user) {
      const {data: notificationsData, error: notificationsError} = await supabase
        .from('notifications')
        .select('*')
        .eq('receiver_id', user.id )
        // .single()

        if (notificationsError) {
          console.log('Error fetching notifications:', notificationsError);
        }
    
        if (notificationsData) {
          setNotifications(notificationsData)
          console.log('Notifications Data:', notifications)
        }
    }
    
    
  }

  useEffect( () => {
    fetchNotifications()
  },[])


  return (
    <div className={`h-full text-white bg-black p-5
    `}>
      <div className="w-full flex space-x-2">
        <h1 className="text-xl font-bold">Notifications</h1>
        {/* <button className='ml-auto' onClick={() => setIsOpen(!isOpen)}>
          <HiXMark className="text-xl text-white hover:text-gray2" />
        </button> */}
      </div>
      <div className="flex flex-col gap-2">
        {notifications.map( (notification, index) => {
          if (notification.prj_join_request) {
            return <NotificationProjectRequest key={index} name={notification.name} image={notification.image} link={notification.link} />
          }
        })}


      </div>
    </div>
  );
}