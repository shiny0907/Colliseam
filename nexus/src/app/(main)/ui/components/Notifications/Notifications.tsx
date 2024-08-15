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

  interface Notification {
    name: string;
    link: string;
    image: string;
    ad: boolean;
    receiver_id: string;
    follow: boolean;
    reply: boolean;
    like: boolean;
    prj_join_request: boolean;
    read: boolean;
    creator_id: string;
    post_reply: string;
    post_id: string;
    project_id: string;
  }
  
  const [replyNotification, setReplyNotification] = useState<Notification[]>([]);
  const [likeNotification, setLikeNotification] = useState<any[]>([]);
  const [followNotification, setFollowNotification] = useState<Notification[]>([]);
  const [mentionNotification, setMentionNotification] = useState<Notification[]>([]);
  const [projectRequestNotification, setProjectRequestNotification] = useState<Notification[]>([]);

  const fetchNotifications = async () => {
    // Follow Notifications
    const { data: {user}, error: userError } = await supabase.auth.getUser();
    if (user) {
      const {data: notificationsData, error: notificationsError} = await supabase
        .from('notifications')
        .select('*')
        .eq('receiver_id', user.id );

        if (notificationsError) {
          console.log('Error fetching notifications:', notificationsError);
        }
    
        if (notificationsData) {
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
          });
        }
    }
    
    
  }

  useEffect( () => {
    fetchNotifications()
  })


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
        {followNotification.map((notification, index) => (
          <NotificationFollow key={index} follower={notification.creator_id} />
        ))}
        {likeNotification.map( (notification, index) => (
          <NotificationUpvote key={index} creator_id={notification.creator_id} post_id={notification.post_id} />
        ))}
        {replyNotification.map( (notification, index) => (
          <NotificationReply key={index} post_id={notification.post_id} post_reply={notification.post_reply} creator_id={notification.creator_id} />
        ))}
        {projectRequestNotification.map((notification, index) => (
          <NotificationProjectRequest key={index} requestor={notification.creator_id} receiver={notification.receiver_id} projectid={notification.project_id} />
        ))}


      </div>
    </div>
  );
}