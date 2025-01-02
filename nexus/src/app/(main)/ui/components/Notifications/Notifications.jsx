"use client";
// import { Notification } from './types'
import { createClient } from "@/utils/supabase/client";
import { useState, useEffect } from "react";

import RefreshCache from "@/app/ui/refresh-cache";
import NotificationFollow from "./notification-follow";
import NotificationUpvote from "./notification-upvote";
import NotificationReply from "./notification-reply";
import NotificationProjectRequest from "./notification-prjrequest";

import { HiXMark } from "react-icons/hi2";

export default function Notifications({}) {
    const supabase = createClient();

    const [notifications, setNotifications] = useState([]);

    const fetchNotifications = async () => {
        // Follow Notifications
        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();
        if (user) {
            const { data: notificationsData, error: notificationsError } = await supabase
                .from("notifications")
                .select("*")
                .eq("receiver_id", user.id);
            // .single()

            if (notificationsError) {
                console.log("Error fetching notifications:", notificationsError);
            }

            if (notificationsData) {
                setNotifications(notificationsData);
                // console.log('Notifications Data:', notifications)
            }
        }
    };

    useEffect(() => {
        fetchNotifications();
    }, []);

    return (
        <div className={`h-full border-r border-blackLight bg-black text-white`}>
            <div className="flex w-full p-5">
                <h1 className="text-xl font-bold">Notifications</h1>
            </div>
            <RefreshCache check={fetchNotifications} recurr={true} />
            <div className="flex flex-col gap-2 overflow-y-auto">
                {notifications.map((notification, index) => {
                    if (notification.prj_join_request) {
                        return (
                            <NotificationProjectRequest
                                key={index}
                                id={notification.id}
                                name={notification.name}
                                image={notification.image}
                                link={notification.link}
                                creator_id={notification.creator_id}
                                time={notification.created_at}
                                status={notification.status}
                            />
                        );
                    }
                })}
            </div>
        </div>
    );
}
